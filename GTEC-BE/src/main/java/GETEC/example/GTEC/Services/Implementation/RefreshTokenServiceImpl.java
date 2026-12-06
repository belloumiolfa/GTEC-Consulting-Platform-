package GETEC.example.GTEC.Services.Implementation;

import GETEC.example.GTEC.Configuration.Utils.JwtUtil;
import GETEC.example.GTEC.DTOs.Auth.OAuthToken;
import GETEC.example.GTEC.Entities.Token;
import GETEC.example.GTEC.Entities.User;
import GETEC.example.GTEC.Repositories.TokenRepository;
import GETEC.example.GTEC.Services.RefreshTokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;


@Service
@RequiredArgsConstructor

public class RefreshTokenServiceImpl implements RefreshTokenService {

    @Value("${app.jwt.refresh-token.expiration-ms}")
    private Long refreshTokenDurationMs;

    private final TokenRepository tokenRepository;
    private final JwtUtil jwtUtil;
    private final MessageSource messageSource;

    @Override
    public Token createRefreshToken(User user) {
        // Delete existing refresh token if exists
        tokenRepository.findByUser(user).ifPresent(existing -> {
            tokenRepository.deleteById(existing.getId());
        });

        // Create new refresh token
        Token refreshToken = new Token();
        refreshToken.setUser(user);
        refreshToken.setToken(UUID.randomUUID().toString());
        refreshToken.setExpiryDate(Instant.now().plusMillis(refreshTokenDurationMs));

        // Save and return the refresh token
        return tokenRepository.save(refreshToken);
    }

    @Override
    public void deleteByToken(String token) {
        tokenRepository.findByToken(token)
                .ifPresent(tokenRepository::delete);

    }
    @Override
    public OAuthToken renewAccessToken(String refreshTokenStr, Locale locale) {

        Token refreshToken = tokenRepository.findByToken(refreshTokenStr)
                .orElseThrow(() -> new RuntimeException(
                        messageSource.getMessage("refreshToken.not_found",
                                null,
                                LocaleContextHolder.getLocale())
                ));

        verifyExpiration(refreshToken);
        User user = refreshToken.getUser();

        // Generate new access token, newRefreshToken
        String newAccessToken = jwtUtil.generateToken(user);
        String newRefreshToken = createRefreshToken(user).getToken();

        return OAuthToken.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .build();
    }

    @Override
    public Token verifyExpiration(Token token) {
        if (token.getExpiryDate().isBefore(Instant.now())) {
            // Token expired, delete it
            deleteByToken(token.getToken());
            throw new RuntimeException(
                    messageSource.getMessage("refreshToken.expired",
                    null,
                    LocaleContextHolder.getLocale())
            );
        }
        return token;
    }

}



