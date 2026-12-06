package GETEC.example.GTEC.DTOs.Student.Requests;

import GETEC.example.GTEC.Validations.SequenceValidation;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class StudentData {
    @NotBlank(message = "{student.firstName.required}")
    @Size(max = 50, message = "{student.firstName.size}")
    private String firstName;

    @NotBlank(message = "{student.lastName.required}")
    @Size(max = 50, message = "{student.lastName.size}")
    private String lastName;

    @NotBlank(message = "{student.email.required}")
    @Email(message = "{student.email.invalid}")
    private String email;

    @NotBlank(message = "{student.phone.required}")
    @Size(min = 8, max = 20, message = "{student.phone.size}")
    @Pattern(regexp = "^\\+?[0-9]{7,15}$", message = "{student.phone.invalid}", groups = SequenceValidation.Advanced.class)
    private String phone;

    @NotBlank(message = "{student.location.required}")
    private String location;

    @Size(max = 500, message = "{student.resume.size}")
    private String resume;

    private List<@NotBlank(message = "{student.education.notblank}") String> education;

    // Optional file, you may validate size/type if needed
    private MultipartFile photo;

}
