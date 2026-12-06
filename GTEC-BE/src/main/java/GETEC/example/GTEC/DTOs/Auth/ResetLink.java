package GETEC.example.GTEC.DTOs.Auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class ResetLink {
    @NotBlank(message = "{email.required}")
    @Email(message = "{email.invalid}")
    private String email;
}
