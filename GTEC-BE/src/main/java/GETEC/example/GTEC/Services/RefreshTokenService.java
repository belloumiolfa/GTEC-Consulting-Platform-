package GETEC.example.GTEC.Services;

import GETEC.example.GTEC.DTOs.Auth.OAuthToken;
import GETEC.example.GTEC.Entities.Token;
import GETEC.example.GTEC.Entities.User;
import com.nimbusds.oauth2.sdk.token.RefreshToken;

import java.util.Locale;
import java.util.Optional;

public interface RefreshTokenService {
    Token createRefreshToken(User user);
    void deleteByToken(String refreshToken);
    OAuthToken renewAccessToken(String refreshTokenStr, Locale locale);
    Token verifyExpiration(Token token);

 }
