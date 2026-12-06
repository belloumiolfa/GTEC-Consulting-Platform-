package GETEC.example.GTEC.DTOs.Auth;

import GETEC.example.GTEC.Validations.SequenceValidation;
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

public class Credentials {
    @NotBlank(message = "{email.required}", groups = SequenceValidation.Basic.class)
    @Email(message = "{email.invalid}", groups = SequenceValidation.Basic.class)
    private String email;

    @NotBlank(message = "{password.required}", groups = SequenceValidation.Basic.class)
    private String password;
}
