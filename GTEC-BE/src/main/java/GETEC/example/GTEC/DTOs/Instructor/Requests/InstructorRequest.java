package GETEC.example.GTEC.DTOs.Instructor.Requests;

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
@Data
@NoArgsConstructor
@AllArgsConstructor

public class InstructorRequest {
    @NotBlank(message = "{instructor.firstName.notBlank}", groups = SequenceValidation.Basic.class)
    private String firstName;

    @NotBlank(message = "{instructor.lastName.notBlank}", groups = SequenceValidation.Basic.class)
    private String lastName;

    @NotBlank(message = "{instructor.profession.notBlank}", groups = SequenceValidation.Basic.class)
    private String profession;

    @NotBlank(message = "{instructor.email.notBlank}", groups = SequenceValidation.Basic.class)
    @Email(message = "{instructor.email.invalid}", groups = SequenceValidation.Advanced.class)
    private String email;

    @NotBlank(message = "{instructor.phone.notBlank}", groups = SequenceValidation.Basic.class)
    @Pattern(regexp = "^\\+?[0-9]{7,15}$", message = "{instructor.phone.invalid}", groups = SequenceValidation.Advanced.class)
    private String phone;

    @NotBlank(message = "{instructor.resume.notBlank}", groups = SequenceValidation.Basic.class)
    @Size(
            min = 50,
            max = 1000,
            message = "{instructor.resume.size}", // you can customize this message in your i18n files
            groups = SequenceValidation.Basic.class
    )
    private String resume;

}
