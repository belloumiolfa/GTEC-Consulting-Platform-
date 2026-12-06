package GETEC.example.GTEC.DTOs.Auth;

import GETEC.example.GTEC.Validations.Annotation.PasswordMatches;
import GETEC.example.GTEC.Validations.Annotation.ValidPassword;
import GETEC.example.GTEC.Validations.SequenceValidation;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class NewPassword {
    private String token;

    @NotBlank(message = "{password.required}", groups = SequenceValidation.Basic.class)
    @Size(min = 8, max = 64, message = "{password.size}", groups = SequenceValidation.Basic.class)
    @ValidPassword( groups = SequenceValidation.Advanced.class)
    private String password;

    @NotBlank(message = "{password.confirm.required}", groups = SequenceValidation.Basic.class)
    private String confirmPassword;

}

