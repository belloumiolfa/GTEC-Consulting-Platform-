package GETEC.example.GTEC.DTOs.Instructor.Requests;

import GETEC.example.GTEC.Validations.SequenceValidation;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
public class InstructorData {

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

    //@NotBlank(message = "{instructor.gender.notBlank}", groups = SequenceValidation.Basic.class)
    private String gender;

    //@NotBlank(message = "{instructor.address.notBlank}", groups = SequenceValidation.Basic.class)
    private String address;

    //@NotEmpty(message = "{instructor.educations.notEmpty}", groups = SequenceValidation.Basic.class)
    //@NotBlank(message = "{instructor.educations.entry.notBlank}", groups = SequenceValidation.Basic.class)>
     private List<String> skills;
    private Long course;

    //@NotNull(message = "{instructor.photo.notNull}", groups = SequenceValidation.Create.class)
     //private MultipartFile photo;

        private List<EducationDto> education; // rows
        private List<ExperienceDto> experience;

        // getters/setters
        @Builder
        @Data
        @NoArgsConstructor
        @AllArgsConstructor
        public static class EducationDto {
            @NotBlank private String title;
            @NotBlank private String institute;
            // getters/setters
        }
        @Builder
        @Data
        @NoArgsConstructor
        @AllArgsConstructor
        public static class ExperienceDto {
            @NotBlank private String title;
            @NotBlank private String company;
            private String years; // e.g., "2019-2023"
            // getters/setters
        }


}

