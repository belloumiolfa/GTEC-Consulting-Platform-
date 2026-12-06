package GETEC.example.GTEC.DTOs.Auth;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class OAuthToken {
    @NotBlank(message = "{token.required}")
    private String accessToken;

    @NotBlank(message = "{refreshToken.required}")
    private String refreshToken;
}
