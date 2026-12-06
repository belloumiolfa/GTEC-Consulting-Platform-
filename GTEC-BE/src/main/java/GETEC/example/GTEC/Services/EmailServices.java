package GETEC.example.GTEC.Services;

import GETEC.example.GTEC.Entities.Account;
import GETEC.example.GTEC.Entities.User;

import java.io.IOException;
import java.util.Locale;

public interface EmailServices {
    void sendVerificationEmail(User user, String code, Locale locale) throws IOException;
    void sendResetPasswordEmail(String fullName,String email, Locale locale, String jwt) throws IOException;
}
