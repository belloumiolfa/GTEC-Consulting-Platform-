package GETEC.example.GTEC.Services.Implementation;

import GETEC.example.GTEC.Configuration.Utils.JwtUtil;
import GETEC.example.GTEC.Configuration.Utils.SocialAuthHelper;
import GETEC.example.GTEC.DTOs.Auth.*;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.Entities.*;
import GETEC.example.GTEC.Enums.Role;
import GETEC.example.GTEC.Repositories.*;
import GETEC.example.GTEC.Services.AuthServices;
import GETEC.example.GTEC.Services.EmailServices;
import GETEC.example.GTEC.Services.RefreshTokenService;
import io.jsonwebtoken.JwtException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.MessageSource;
import org.springframework.data.rest.webmvc.ResourceNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AuthImplementation implements AuthServices {
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final MessageSource messageSource;
    private final EmailServices emailServices;
    private final JwtUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;
    private final SocialAuthHelper socialAuthHelper;
    private final AccountRepository accountRepository;
    private final TokenRepository tokenRepository;
    private final MediaRepository mediaRepository;

    @Value("${auth.code.expiration.minutes}")
    private int codeExpirationMinutes;

    // Generate a 6-digit random number
    public int generateRandomNumber() {
        Random random = new Random();
        return 100000 + random.nextInt(900000); // Generates a number between 100000 and 999999
    }
    // 1. Register
    @Override
    public Success register(RegisterData data, Locale locale) throws IOException {
        Student student = (Student) Student.builder()
                .email(data.getEmail())
                .password(passwordEncoder.encode(data.getPassword()))
                .firstName(data.getFirstName())
                .lastName(data.getLastName())
                .phone(data.getPhone())
                .roles(Set.of(Role.STUDENT))
                .enabled(false)
                .code(String.valueOf(generateRandomNumber()))
                .codeGeneratedAt(LocalDateTime.now())
                .build();

        userRepository.save(student);
        emailServices.sendVerificationEmail(student, student.getCode(), locale);
        String successMessage = messageSource.getMessage("register.success", null, locale);

        return Success.builder()
                .code(200)
                .message(successMessage)
                .entityId(student.getId())
                .build();
    }

    // 2. Enable User
    @Override
    public Success enableUser(Long userId, String code, Locale locale) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        messageSource.getMessage("user.not.found", null, locale)
                ));

        // Check if the validation code matches
        if (!user.getCode().equals(code)) {
            throw new IllegalArgumentException(  // Custom exception
                    messageSource.getMessage("user.validation.code.invalid", null, locale)
            );
        }
        // Check if the validation code date expiration
        if (user.getCodeGeneratedAt() == null ||
                user.getCodeGeneratedAt().plusMinutes(codeExpirationMinutes).isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    messageSource.getMessage("user.validation.code.expired", null, locale)
            );
        }

        user.setEnabled(true);
        userRepository.save(user);

        String successMessage = messageSource.getMessage("user.enabled.success", null, locale);

        return Success.builder()
                .code(200)
                .message(successMessage)
                .entityId(user.getId())
                .build();
    }

    // 3. Resend code
    @Override
    public Success resendCode(Long id, Locale locale) throws IOException {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        messageSource.getMessage("user.not.found", null, locale)
                ));

        user.setCode(String.valueOf(generateRandomNumber()));
        user.setCodeGeneratedAt(LocalDateTime.now());
        userRepository.save(user);
        emailServices.sendVerificationEmail(user, user.getCode(), locale);

        String successMessage = messageSource.getMessage("user.code.resent.success", null, locale);

        return Success.builder()
                .code(200)
                .message(successMessage)
                .entityId(user.getId())
                .build();
    }

    // 4. Accept User by Admin
    @Override
    public Success acceptUser(Long userId, Long adminId, Locale locale) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        messageSource.getMessage("user.not.found", null, locale)
                ));

        user.setAcceptedBy(userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        messageSource.getMessage("user.not.found", null, locale)
                ))
        );

        user.setEnabled(true);
        userRepository.save(user);

        String successMessage = messageSource.getMessage("user.accept.success", null, locale);

        return Success.builder()
                .code(200)
                .message(successMessage)
                .entityId(user.getId())
                .build();
    }

    // 5. Login
    @Override
    public OAuthToken login(Credentials credentials, Locale locale) {

        // Check if user exists
        User user = userRepository.findByEmail(credentials.getEmail())
                .orElseThrow(() -> new BadCredentialsException(
                        "email: " + messageSource.getMessage("auth.email.not.found", null, locale)
                ));

        if(!user.isEnabled()){
            throw new BadCredentialsException(
                    "email: "+messageSource.getMessage("auth.not.enable", null, locale)
            );

        }
        // Check if password is correct
        if (!passwordEncoder.matches(credentials.getPassword(), user.getPassword())) {
            throw new BadCredentialsException(
                    "password: "+messageSource.getMessage("auth.password.invalid", null, locale)
            );
        }

        // Generate and return token
        String accessToken = jwtUtil.generateToken(user);
        String refreshToken = refreshTokenService.createRefreshToken(user).getToken();

        return OAuthToken.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .build();
    }

  /*  @Override
    public OAuthToken loginWithGoogle(String token, Locale locale) {
        Map<String, String> userInfo = socialAuthHelper.verifyGoogleToken(token);
        String email = userInfo.get("email");
        Optional<User> userOpt = userRepository.findByEmail(email);
        User user;

        if (userOpt.isPresent()) {
            user = userOpt.get();
        } else {

             user = User.builder()
                     .email(email)
                     .roles(Set.of(Role.STUDENT))
                     .enabled(true)
                     .build();
            userRepository.save(user);

            // After creating and saving the User:
            String birthDateStr = userInfo.get("birthDate"); // Format: YYYY-MM-DD
            LocalDate birthDate = null;
            if (birthDateStr != null && !birthDateStr.isEmpty()) {
                birthDate = LocalDate.parse(birthDateStr); // assuming format is valid
            }
            byte[] profilePictureBytes = socialAuthHelper.fetchProfilePicture(userInfo.get("picture"));
            String base64Image = Base64.getEncoder().encodeToString(profilePictureBytes);

            Account account =Account.builder()
                    .firstName(userInfo.get("first_name"))
                    .lastName(userInfo.get("last_name"))
                    .gender(userInfo.get("gender"))
                    .birthDate(birthDate)
                    .locale(userInfo.get("locale"))
                    .profilePicture(base64Image)
                    .user(user)
                    .build();
            accountRepository.save(account);

        }

        // Generate and return token
        String accessToken = jwtUtil.generateToken(user);
        String refreshToken = refreshTokenService.createRefreshToken(user).getToken();

        return OAuthToken.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .build();
    }
*/
  /*
    @Override
    public OAuthToken loginWithGoogle(String idToken, Locale locale) {
       Map<String, String> userInfo = socialAuthHelper.verifyGoogleToken(idToken); // <-- new method
       if (userInfo == null || userInfo.get("email") == null || userInfo.get("email").isBlank()) {
           throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Google token: email missing");
       }

       String email = userInfo.get("email");
       User user = userRepository.findByEmail(email)
               .orElseGet(() -> userRepository.save(
                       User.builder()
                               .email(email)
                               .roles(Set.of(Role.STUDENT))
                               .enabled(true)
                               .build()
               ));

       // Create Account if absent (idempotent upsert style)
       accountRepository.findByUserId(user.getId()).orElseGet(() -> {
           LocalDate birthDate = null;
           String birthDateStr = userInfo.get("birthDate");
           if (birthDateStr != null && !birthDateStr.isBlank()) {
               try { birthDate = LocalDate.parse(birthDateStr); } catch (Exception ignored) {}
           }

           String pictureUrl = userInfo.getOrDefault("picture", "");
           String base64Image = null;
           if (!pictureUrl.isBlank()) {
               try {
                   byte[] bytes = socialAuthHelper.fetchProfilePicture(pictureUrl); // ok if you want to store bytes
                   base64Image = Base64.getEncoder().encodeToString(bytes);
               } catch (Exception ignored) {
                   // fall back to storing URL only (recommended)
               }
           }

           Account acc = Account.builder()
                   .firstName(userInfo.getOrDefault("first_name", ""))
                   .lastName(userInfo.getOrDefault("last_name", ""))
                   .gender(userInfo.getOrDefault("gender", ""))
                   .birthDate(birthDate)
                   .locale(userInfo.getOrDefault("locale", ""))
                   .profilePicture(base64Image) // or store pictureUrl directly in a separate field
                   .user(user)
                   .build();

           return accountRepository.save(acc);
       });

       String accessToken = jwtUtil.generateToken(user);
       String refreshToken = refreshTokenService.createRefreshToken(user).getToken();

       return OAuthToken.builder()
               .accessToken(accessToken)
               .refreshToken(refreshToken)
               .build();
   }
    */

   /* @Override
    public OAuthToken loginWithGoogle(String idToken, Locale locale) {

        // 1) Verify token and extract basic profile
        Map<String, String> userInfo = socialAuthHelper.verifyGoogleToken(idToken);
        if (userInfo == null || userInfo.get("email") == null || userInfo.get("email").isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Google token: email missing");
        }
        final String email = userInfo.get("email");

        // 2) Find user; if absent, create a Student (with MUTABLE roles)
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            Student student = Student.builder()
                  .email(email)
                  .enabled(true)
                  .firstName(userInfo.getOrDefault("first_name", ""))
                  .lastName(userInfo.getOrDefault("last_name", ""))
                  .roles(new java.util.HashSet<>(java.util.List.of(Role.STUDENT)))
                  .build();
            return userRepository.save(student);
        });

        // 3) Ensure STUDENT role is present
        if (user.getRoles() == null) {
            user.setRoles(new java.util.HashSet<>());
        }

        if (!user.getRoles().contains(Role.STUDENT)) {
            user.getRoles().add(Role.STUDENT);
            user = userRepository.save(user);
        }

        // 4) Create Account if absent (idempotent upsert style)
        final User finalUser = user;
        Account account = accountRepository.findByUserId(user.getId()).orElseGet(() -> {
            java.time.LocalDate birthDate = null;
            String birthDateStr = userInfo.get("birthDate"); // likely empty unless you enriched via People API
            if (birthDateStr != null && !birthDateStr.isBlank()) {
                try {
                    birthDate = java.time.LocalDate.parse(birthDateStr);
                } catch (Exception ignored) {}
            }
            String pictureUrl = userInfo.getOrDefault("picture", "");
            String base64Image = null;
            if (!pictureUrl.isBlank()) {
                try {
                    byte[] bytes = socialAuthHelper.fetchProfilePicture(pictureUrl);
                    if (bytes != null && bytes.length > 0) {
                        base64Image = java.util.Base64.getEncoder().encodeToString(bytes);
                    }
                } catch (Exception ignored) {
                    // OK: we'll still keep the URL in Media below
                }
            }
            Account acc = Account.builder()
                  .firstName(userInfo.getOrDefault("first_name", ""))
                  .lastName(userInfo.getOrDefault("last_name", ""))
                  .gender(userInfo.getOrDefault("gender", "")) // empty unless People API enrichment
                  .birthDate(birthDate)
                  .locale(userInfo.getOrDefault("locale", ""))
                  .profilePicture(base64Image) // optional: you’re also saving URL in Media below
                  .user(finalUser)
                  .build();
            return accountRepository.save(acc);
        });

        // 5) Save profile photo as Media (type=PROFILE), once per user if not already present
        String pictureUrl = userInfo.getOrDefault("picture", "");
        if (pictureUrl != null && !pictureUrl.isBlank()) {
            // Idempotency guard: only create if no existing PROFILE media for this URL
            boolean exists = mediaRepository.existsByTypeAndUrl("PROFILE", pictureUrl);
            if (!exists) {
                Media media = Media.builder()
                      .type("PROFILE")
                      .url(pictureUrl)
                      .title((user.getFirstName() != null && !user.getFirstName().isBlank()
                              ? user.getFirstName() + " "
                              : "") + (user.getLastName() != null ? user.getLastName() : "") + " profile")
                      // course and lesson remain null (profile media)
                      .build();
                mediaRepository.save(media);
            }
        }

        // 6) Issue tokens
        String accessToken = jwtUtil.generateToken(user);
        String refreshToken = refreshTokenService.createRefreshToken(user).getToken();

        return OAuthToken.builder()
              .accessToken(accessToken)
              .refreshToken(refreshToken)
              .build();
    }
*/

    @Override
    @Transactional
    public OAuthToken loginWithGoogle(String idToken, Locale locale) {

        // 1️⃣ Verify Google ID token
        Map<String, String> userInfo = socialAuthHelper.verifyGoogleToken(idToken);
        if (userInfo == null || userInfo.get("email") == null || userInfo.get("email").isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Google token");
        }

        final String email = userInfo.get("email");

        // 2️⃣ Find or create User (Student)
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            Student student = Student.builder()
                    .email(email)
                    .enabled(true)
                    .firstName(userInfo.getOrDefault("first_name", ""))
                    .lastName(userInfo.getOrDefault("last_name", ""))
                    .roles(new HashSet<>(Set.of(Role.STUDENT)))
                    .build();
            return userRepository.save(student);
        });

        // 3️⃣ Ensure STUDENT role
        if (user.getRoles() == null) {
            user.setRoles(new HashSet<>());
        }
        if (!user.getRoles().contains(Role.STUDENT)) {
            user.getRoles().add(Role.STUDENT);
            user = userRepository.save(user);
        }

        // 4️⃣ Create Account if absent
        User finalUser = user;
        accountRepository.findByUserId(user.getId()).orElseGet(() -> {
            Account account = Account.builder()
                    .firstName(userInfo.getOrDefault("first_name", ""))
                    .lastName(userInfo.getOrDefault("last_name", ""))
                    .locale(userInfo.getOrDefault("locale", ""))
                    .user(finalUser)
                    .build();
            return accountRepository.save(account);
        });

        // 5️⃣ Download Google photo → save locally → Media
        String pictureUrl = userInfo.get("picture");

        if (pictureUrl != null && !pictureUrl.isBlank()) {

            String localPhotoPath = saveGoogleProfilePhoto(pictureUrl, user.getId());

            if (localPhotoPath != null) {

                Media media = mediaRepository
                        .findByTypeAndUrl("PROFILE", localPhotoPath)
                        .orElseGet(() -> mediaRepository.save(
                                Media.builder()
                                        .type("PROFILE")
                                        .url(localPhotoPath) // ✅ LOCAL PATH
                                        .title(finalUser.getFirstName() + " " + finalUser.getLastName())
                                        .build()
                        ));

                // 🔗 Link Media → User
                if (user.getPhoto() == null || !user.getPhoto().getId().equals(media.getId())) {
                    user.setPhoto(media);
                    userRepository.save(user);
                }
            }
        }

        // 6️⃣ Generate tokens
        return OAuthToken.builder()
                .accessToken(jwtUtil.generateToken(user))
                .refreshToken(refreshTokenService.createRefreshToken(user).getToken())
                .build();
    }


    private String saveGoogleProfilePhoto(String imageUrl, Long userId) {
        if (imageUrl == null || imageUrl.isBlank()) return null;

        try (InputStream in = new URL(imageUrl).openStream()) {

            String uploadDir = "uploads/profile/";
            Files.createDirectories(Paths.get(uploadDir));

            String fileName = "user-" + userId + ".jpg";
            Path targetPath = Paths.get(uploadDir, fileName);

            Files.copy(in, targetPath, StandardCopyOption.REPLACE_EXISTING);

            // ✅ return RELATIVE path (important for frontend)
            return "/uploads/profile/" + fileName;

        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public OAuthToken loginWithFacebook(String token, Locale locale) {
        // 1) Verify token with Facebook and extract profile
        Map<String, String> userInfo = socialAuthHelper.verifyFacebookToken(token);
        if (userInfo == null || userInfo.get("email") == null || userInfo.get("email").isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Facebook token: email missing");
        }

        final String email = userInfo.get("email");

        // 2) Find user; if absent, create a Student (MUTABLE roles)
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            Student student = Student.builder()
                    .email(email)
                    .enabled(true)
                    .firstName(userInfo.getOrDefault("first_name", ""))
                    .lastName(userInfo.getOrDefault("last_name", ""))
                    .roles(new java.util.HashSet<>(java.util.List.of(Role.STUDENT)))
                    .build();
            return userRepository.save(student);
        });

        // 3) Ensure STUDENT role is present
        if (user.getRoles() == null) {
            user.setRoles(new java.util.HashSet<>());
        }
        if (!user.getRoles().contains(Role.STUDENT)) {
            user.getRoles().add(Role.STUDENT);
            user = userRepository.save(user);
        }

        // 4) Create Account if absent (idempotent upsert)
        final User finalUser = user;
        accountRepository.findByUserId(user.getId()).orElseGet(() -> {
            // Facebook birthday is usually "MM/DD/YYYY" (or "MM/DD"); parse leniently
            java.time.LocalDate birthDate = null;
            String birthDateStr = userInfo.get("birthDate");
            if (birthDateStr != null && !birthDateStr.isBlank()) {
                try {
                    if (birthDateStr.matches("\\d{2}/\\d{2}/\\d{4}")) {
                        var fmt = java.time.format.DateTimeFormatter.ofPattern("MM/dd/yyyy");
                        birthDate = java.time.LocalDate.parse(birthDateStr, fmt);
                    } else if (birthDateStr.matches("\\d{2}/\\d{2}")) {
                        // No year provided; skip assigning
                    } else if (birthDateStr.matches("\\d{4}-\\d{2}-\\d{2}")) {
                        birthDate = java.time.LocalDate.parse(birthDateStr); // ISO
                    }
                } catch (Exception ignored) {}
            }

            String pictureUrl = userInfo.getOrDefault("picture", "");
            String base64Image = null;
            if (!pictureUrl.isBlank()) {
                try {
                    byte[] bytes = socialAuthHelper.fetchProfilePicture(pictureUrl);
                    if (bytes != null && bytes.length > 0) {
                        base64Image = java.util.Base64.getEncoder().encodeToString(bytes);
                    }
                } catch (Exception ignored) {
                    // OK to proceed without embedding; you may store URL elsewhere if you have a field
                }
            }

            Account acc = Account.builder()
                    .firstName(userInfo.getOrDefault("first_name", ""))
                    .lastName(userInfo.getOrDefault("last_name", ""))
                    .gender(userInfo.getOrDefault("gender", "")) // "male"/"female"/etc. if provided
                    .birthDate(birthDate)
                    .locale(userInfo.getOrDefault("locale", ""))
                    .profilePicture(base64Image)
                    .user(finalUser)
                    .build();

            return accountRepository.save(acc);
        });

        // 5) Issue tokens
        String accessToken = jwtUtil.generateToken(user);
        String refreshToken = refreshTokenService.createRefreshToken(user).getToken();

        return OAuthToken.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .build();
    }

    @Override
    public Success sendResetLink(String email, Locale locale) throws IOException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        messageSource.getMessage("user.not.found", null, locale)
                ));
        String fullName = "";
        Account account =accountRepository.findByUser(user);
        if (account != null) {
            fullName = (account.getFirstName() != null ? account.getFirstName() : "") + " " +
                    (account.getLastName() != null ? account.getLastName() : "");
        }

        var jwtToken =jwtUtil.generatePasswordResetToken(user);
        emailServices.sendResetPasswordEmail(fullName, email,  locale,  jwtToken);

        String successMessage = messageSource.getMessage("send.reset.link.success", null, locale);

        return Success.builder()
                .code(200)
                .message(successMessage)
                .entityId(user.getId())
                .build();
    }

    @Override
    public Success resetPassword(NewPassword request, Locale locale) {
        // Verify JWT token and extract user email or ID
        String email;
        try {
            email = jwtUtil.extractUsername(request.getToken());  // assumes token contains the email
        } catch (JwtException e) {
            throw new IllegalArgumentException(
                    messageSource.getMessage("reset.token.invalid", null, locale)
            );
        }
        // Find the user
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        messageSource.getMessage("user.not.found", null, locale)
                ));
        // Update the password
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        userRepository.save(user);
        // Return success response
        return Success.builder()
                .code(200)
                .entityId(user.getId())
                .message(messageSource.getMessage("password.reset.success", null, locale))
                .build();
    }

    @Override
    public Success logout(String refreshToken, Locale locale) {
        // 1. Find refresh token entity by token string
        Token tokenEntity = tokenRepository.findByToken(refreshToken)
                .orElseThrow(() -> new IllegalArgumentException(
                        messageSource.getMessage("refreshToken.not.found", null, locale)
                ));

        // 2. Get associated user
        User user = tokenEntity.getUser();

        // 3. Delete the refresh token
        refreshTokenService.deleteByToken(refreshToken);

        // 4. Return logout success
        return Success.builder()
                .code(200)
                .entityId(user.getId())
                .message(messageSource.getMessage("logout.success", null, locale))
                .build();
    }

    private boolean hasText(String s) {
        return s != null && !s.trim().isEmpty();
    }

    @Override
    public UserData getUserDataById(Long id, Locale locale) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        messageSource.getMessage("user.not.found", null, locale)
                ));

        // Map photo (null-safe)
        String photoUrl = user.getPhoto() != null ? user.getPhoto().getUrl() : null;

        // Determine profile completeness
        boolean complete =
                hasText(user.getFirstName()) &&
                        hasText(user.getLastName()) &&
                        hasText(user.getLocation()) &&
                        hasText(photoUrl) &&
                        hasText(user.getEmail());

        // Map User -> UserData
        return UserData.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName() )
                .photo(photoUrl)
                .profileComplete(complete)
                .roles(user.getRoles().stream()
                        .map(Role::name) // convert enum to string
                        .toList()
                )
                .build();

    }

}
