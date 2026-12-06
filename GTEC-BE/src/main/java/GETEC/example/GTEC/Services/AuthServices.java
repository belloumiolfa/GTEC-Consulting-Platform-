package GETEC.example.GTEC.Services;

import GETEC.example.GTEC.DTOs.Auth.*;
import GETEC.example.GTEC.DTOs.Success;

import java.io.IOException;
import java.util.Locale;

public interface AuthServices {
    Success register(RegisterData data, Locale locale) throws IOException;
    Success enableUser(Long userId, String code, Locale locale);
    Success resendCode(Long id, Locale locale) throws IOException;
    Success acceptUser(Long userId, Long adminId, Locale locale);
    OAuthToken login(Credentials credentials, Locale locale);
    OAuthToken loginWithGoogle(String token, Locale locale);
    OAuthToken loginWithFacebook(String token, Locale locale);
    Success sendResetLink(String email, Locale locale) throws IOException;
    Success resetPassword(NewPassword request, Locale locale);
    Success logout(String refreshToken,Locale locale);
    UserData getUserDataById(Long id, Locale locale);
}
