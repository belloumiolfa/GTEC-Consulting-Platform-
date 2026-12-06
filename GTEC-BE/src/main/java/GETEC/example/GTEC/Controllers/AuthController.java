package GETEC.example.GTEC.Controllers;

import GETEC.example.GTEC.DTOs.Auth.*;
import GETEC.example.GTEC.DTOs.Course.Requests.AskForCourse;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.Services.AuthServices;
import GETEC.example.GTEC.Services.CourseServices;
import GETEC.example.GTEC.Services.RefreshTokenService;
import GETEC.example.GTEC.Validations.SequenceValidation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.Locale;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Validated
public class AuthController {
    private final AuthServices authServices;
    private final RefreshTokenService refreshTokenService;
    private final CourseServices courseServices;

    // --- Helpers ---
    private Locale resolveLocale(Locale injectedLocale, String langParam) {
        if (langParam != null && !langParam.isBlank()) {
            return Locale.forLanguageTag(langParam);
        }
        return Optional.ofNullable(injectedLocale).orElse(Locale.FRANCE);
    }

    private static final String JSON_UTF8 = MediaType.APPLICATION_JSON_VALUE + "; charset=UTF-8";

    // 1. Register
    @PostMapping(value = "/register", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Success> register(
            @Validated(SequenceValidation.Ordered.class) @RequestBody RegisterData registerData,
            Locale locale) throws IOException {
        Success response = authServices.register(registerData, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    // 2. Enable User
    @PutMapping(value = "/validate", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Success> enableUser(
            @RequestBody Validate validate, Locale locale) {
        Success response = authServices.enableUser(validate.getId(), validate.getCode(), locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    // 3. Resend code
    @PutMapping(value = "/resend", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Success> resendCode(@RequestParam Long id, Locale locale) throws IOException {
        Success response = authServices.resendCode(id, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    // 4. Accept User by Admin  (adminId manquait @RequestParam)
    @PutMapping(value = "/accept", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Success> acceptUser(
            @RequestParam Long userId,
            @RequestParam Long adminId,
            Locale locale) {
        Success response = authServices.acceptUser(userId, adminId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    // 5. Login
    @PostMapping(value = "/login", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<OAuthToken> login(
            @Validated(SequenceValidation.Ordered.class) @RequestBody Credentials credentials,
            Locale locale) {
        OAuthToken response = authServices.login(credentials, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    // 6. Refresh token (éviter String brut)
    public static record RefreshTokenRequest(String refreshToken) {}
    @PostMapping(value = "/refresh-token", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<OAuthToken> refreshToken(
            @Valid @RequestBody RefreshTokenRequest req, Locale locale) {
        OAuthToken response = refreshTokenService.renewAccessToken(req.refreshToken(), locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    // 7. Login with Google
    @PostMapping(value = "/google", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<OAuthToken> loginWithGoogle(@RequestBody GoogleLogin request, Locale locale) throws IOException, InterruptedException {
        OAuthToken response = authServices.loginWithGoogle(request.getToken(), locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    // 8. Login with Facebook (signature corrigée)
    public static record FacebookLogin(String token) {}
    @PostMapping(value = "/facebook", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<OAuthToken> loginWithFacebook(@RequestBody FacebookLogin request, Locale locale) {
        OAuthToken response = authServices.loginWithFacebook(request.token(), locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    // 9. Forget Password
    @PostMapping(value = "/forget-password", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Success> forgetPassword(@Valid @RequestBody ResetLink request, Locale locale) throws IOException {
        Success response = authServices.sendResetLink(request.getEmail(), locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    // 10. Reset Password
    @PostMapping(value = "/reset-password", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Success> resetPassword(
            @Validated(SequenceValidation.Ordered.class) @RequestBody NewPassword request, Locale locale) {
        Success response = authServices.resetPassword(request, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    // 11. Logout
    @PostMapping(value = "/logout", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Success> logout(@RequestParam String refreshToken, Locale locale) {
        Success response = authServices.logout(refreshToken, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    // 12. Logged in user
    // -> REGEX pour empêcher /users/NaN d'atteindre la méthode (sinon 500)
    @GetMapping(value = "/users/{id:\\d+}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<UserData> getUserById(
            @PathVariable Long id,
            @RequestParam(value = "lang", required = false) String lang,
            Locale locale) {
        Locale effective = resolveLocale(locale, lang);
        UserData userData = authServices.getUserDataById(id, effective);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(userData);
    }

    // --- Public demo endpoints (courses) ---
    @GetMapping(value = "/courses", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Success> getCourses(
            @RequestParam(value = "lang", required = false) String lang,
            Locale locale) {
        Locale effective = resolveLocale(locale, lang);
        Success response = courseServices.getAllCourses(effective);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    @GetMapping(value = "/courses/{courseId:\\d+}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Success> getCourse(
            @PathVariable Long courseId,
            @RequestParam(value = "lang", required = false) String lang,
            Locale locale) {
        Locale effective = resolveLocale(locale, lang);
        Success response = courseServices.getCourse(courseId, effective);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }

    @PostMapping(value = "/demands", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Success> saveDemands(@RequestBody AskForCourse askForCourse, Locale locale) {
        Success response = courseServices.saveDemands(askForCourse, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, JSON_UTF8)
                .body(response);
    }
}
