package GETEC.example.GTEC.Configuration.Utils;


import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.jackson2.JacksonFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.MessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.*;

@Component
@RequiredArgsConstructor
public class SocialAuthHelper {

    @Value("${google.api.token-info-url}")
    private String googleTokenInfoUrl;

    @Value("${google.api.people-url}")
    private String googlePeopleApiUrl;

    @Value("${facebook.api.user-info-url}")
    private String facebookUserInfoUrl;

    @Value("${facebook.api.user-info-fields}")
    private String facebookUserInfoFields;

    @Value("${security.oauth2.google.client-id}")
    private String googleClientId;

    private RestTemplate restTemplate = new RestTemplate();
    private final MessageSource messageSource;
    private final ObjectMapper mapper;

    private final NetHttpTransport transport = new NetHttpTransport();
    private final JacksonFactory json = JacksonFactory.getDefaultInstance();

    public Map<String, String> verifyGoogleToken(String idTokenJwt) {
        try {
            if (idTokenJwt == null || idTokenJwt.isBlank()) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing Google ID token");
            }

            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(transport, json)
                    .setIssuers(Arrays.asList("https://accounts.google.com", "accounts.google.com"))
                    .setAudience(Collections.singletonList(googleClientId))
                    .setAcceptableTimeSkewSeconds(300)
                    .build();

            GoogleIdToken idToken = verifier.verify(idTokenJwt);
            if (idToken == null) {
                // Minimal safe diagnostic (don’t log the full token)
                String aud = null, iss = null;
                try {
                    String[] parts = idTokenJwt.split("\\.");
                    if (parts.length >= 2) {
                        Map<String, Object> payload = decodeB64UrlJson(parts[1]);
                        aud = Objects.toString(payload.get("aud"), null);
                        iss = Objects.toString(payload.get("iss"), null);
                    }
                } catch (Exception ignored) { /* best-effort */ }
                throw new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Google ID token not valid for this client" + (aud != null ? " (aud=" + aud + ", iss=" + iss + ")" : "")
                );
            }

            var p = idToken.getPayload();

            // Build a mutable map with only real ID-token claims
            Map<String, String> out = new HashMap<>();
            out.put("id", Objects.toString(p.getSubject(), ""));
            out.put("email", Objects.toString(p.getEmail(), ""));
            out.put("name", Objects.toString(p.get("name"), ""));
            out.put("first_name", Objects.toString(p.get("given_name"), ""));
            out.put("last_name", Objects.toString(p.get("family_name"), ""));
            out.put("picture", Objects.toString(p.get("picture"), ""));
            out.put("locale", Objects.toString(p.get("locale"), ""));
            // Optional: include email_verified if you need it
            Object ev = p.get("email_verified");
            if (ev != null) out.put("email_verified", String.valueOf(ev));

            // Do NOT add birthDate/gender here: not present in ID tokens.
            // Enrich later via People API using an ACCESS token with the right scopes.

            return out;

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google token verification failed", e);
        }
    }

    private Map<String, Object> decodeB64UrlJson(String segment) throws IOException {
        byte[] bytes = Base64.getUrlDecoder().decode(segment);
        return mapper.readValue(bytes, new TypeReference<Map<String, Object>>() {});
    }

    public byte[] fetchProfilePicture(String url) throws IOException, InterruptedException {
        var client = HttpClient.newHttpClient();
        var req = HttpRequest.newBuilder(URI.create(url)).GET().build();
        var res = client.send(req, HttpResponse.BodyHandlers.ofByteArray());
        if (res.statusCode() >= 200 && res.statusCode() < 300) {
            return res.body();
        }
        throw new IOException("Failed to fetch image, status=" + res.statusCode());
    }
    @SuppressWarnings("unchecked")
    public Map<String, String> verifyFacebookToken(String accessToken) {
        if (accessToken == null || accessToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing Facebook access token");
        }

        try {
            // Build URL: {facebookUserInfoUrl}?fields={fields}&access_token={token}
            // Example fields you can configure:
            // id,first_name,last_name,email,gender,locale,birthday,link,picture.type(large){url}
            URI uri = UriComponentsBuilder
                    .fromHttpUrl(facebookUserInfoUrl)
                    .queryParam("fields", facebookUserInfoFields)
                    .queryParam("access_token", accessToken)
                    .build(true) // keep braces in picture{url}
                    .toUri();

            ResponseEntity<Map> resp = restTemplate.getForEntity(uri, Map.class);
            if (!resp.getStatusCode().is2xxSuccessful() || resp.getBody() == null) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Facebook userinfo call failed");
            }

            Map<String, Object> body = resp.getBody();

            // Graph API error payload?
            if (body.containsKey("error")) {
                Object err = body.get("error");
                String msg = (err != null) ? err.toString() : "unknown";
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Facebook error: " + msg);
            }

            // Required: email (depending on app review/permissions, email may be absent)
            String email = body.get("email") != null ? String.valueOf(body.get("email")) : "";
            if (email.isBlank()) {
                // Your logic requires email; reject if absent
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Facebook did not return an email");
            }

            String id          = body.get("id") != null ? String.valueOf(body.get("id")) : "";
            String firstName   = body.get("first_name") != null ? String.valueOf(body.get("first_name")) : "";
            String lastName    = body.get("last_name") != null ? String.valueOf(body.get("last_name")) : "";
            String gender      = body.get("gender") != null ? String.valueOf(body.get("gender")) : "";
            String locale      = body.get("locale") != null ? String.valueOf(body.get("locale")) : "";
            String link        = body.get("link") != null ? String.valueOf(body.get("link")) : "";

            // Picture URL: picture -> data -> url
            String pictureUrl = "";
            Object pictureObj = body.get("picture");
            if (pictureObj instanceof Map<?, ?> pmap) {
                Object dataObj = ((Map<?, ?>) pmap).get("data");
                if (dataObj instanceof Map<?, ?> dmap) {
                    Object u = ((Map<?, ?>) dmap).get("url");
                    if (u != null) pictureUrl = String.valueOf(u);
                }
            }

            // Birthday: FB often returns "MM/DD/YYYY" or "MM/DD"
            String birthDateRaw = body.get("birthday") != null ? String.valueOf(body.get("birthday")) : "";
            String birthDateIso = "";
            if (!birthDateRaw.isBlank()) {
                try {
                    if (birthDateRaw.matches("\\d{2}/\\d{2}/\\d{4}")) {
                        var fmt = java.time.format.DateTimeFormatter.ofPattern("MM/dd/yyyy");
                        birthDateIso = java.time.LocalDate.parse(birthDateRaw, fmt).toString(); // YYYY-MM-DD
                    } else if (birthDateRaw.matches("\\d{2}/\\d{2}")) {
                        // No year; keep raw or map to --MM-DD (if your model supports it). Here we leave empty.
                        birthDateIso = "";
                    } else if (birthDateRaw.matches("\\d{4}-\\d{2}-\\d{2}")) {
                        birthDateIso = birthDateRaw; // already ISO
                    }
                } catch (Exception ignored) {
                    birthDateIso = "";
                }
            }

            Map<String, String> out = new HashMap<>();
            out.put("id", id);
            out.put("email", email);
            out.put("first_name", firstName);
            out.put("last_name", lastName);
            out.put("gender", gender);
            out.put("locale", locale);
            out.put("birthDate", birthDateIso);
            out.put("link", link);
            out.put("picture", pictureUrl);

            return out;

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Facebook token verification failed", e);
        }
    }

}
