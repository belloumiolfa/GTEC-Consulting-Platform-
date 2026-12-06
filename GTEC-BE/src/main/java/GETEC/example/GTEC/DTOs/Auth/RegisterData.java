package GETEC.example.GTEC.DTOs.Auth;

import GETEC.example.GTEC.DTOs.User.PasswordCarrier;
import GETEC.example.GTEC.Validations.Annotation.PasswordMatches;
import GETEC.example.GTEC.Validations.Annotation.ValidPassword;
import GETEC.example.GTEC.Validations.SequenceValidation;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
@PasswordMatches( groups = SequenceValidation.Advanced.class)
public class RegisterData  implements PasswordCarrier {
    @NotBlank(message = "{firstname.required}", groups = SequenceValidation.Basic.class)
    @Size(min = 2, max = 60, message = "{firstname.size}", groups = SequenceValidation.Basic.class)
    private String firstName;

    @NotBlank(message = "{lastname.required}", groups = SequenceValidation.Basic.class)
    @Size(min = 2, max = 60, message = "{lastname.size}", groups = SequenceValidation.Basic.class)
    private String lastName;

    @NotBlank(message = "{email.required}", groups = SequenceValidation.Basic.class)
    @Email(message = "{email.invalid}", groups = SequenceValidation.Basic.class)
    private String email;

    @NotBlank(message = "{student.phone.required}")
    @Size(min = 8, max = 20, message = "{student.phone.size}")
    @Pattern(regexp = "^\\+?[0-9]{7,15}$", message = "{student.phone.invalid}", groups = SequenceValidation.Advanced.class)
    private String phone;

    @NotBlank(message = "{password.required}", groups = SequenceValidation.Basic.class)
    @Size(min = 8, max = 64, message = "{password.size}", groups = SequenceValidation.Basic.class)
    @ValidPassword( groups = SequenceValidation.Advanced.class)
    private String password;

    @NotBlank(message = "{password.confirm.required}", groups = SequenceValidation.Basic.class)
    private String confirmPassword;

}
