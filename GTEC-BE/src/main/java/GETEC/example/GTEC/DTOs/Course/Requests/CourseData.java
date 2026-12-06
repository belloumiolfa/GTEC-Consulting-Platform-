package GETEC.example.GTEC.DTOs.Course.Requests;

import GETEC.example.GTEC.Validations.SequenceValidation;
import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CourseData {

    @NotBlank(message = "{course.title.required}", groups = SequenceValidation.Basic.class)
    private String title;

    @NotBlank(message = "{course.shortDescription.required}", groups = SequenceValidation.Basic.class)
    private String shortDescription;

    @NotBlank(message = "{course.category.required}", groups = SequenceValidation.Basic.class)
    private String category;

    @NotBlank(message = "{course.level.required}", groups = SequenceValidation.Basic.class)
    private String level;

    @NotEmpty(message = "{course.languages.required}", groups = SequenceValidation.Basic.class)
    private List<String> languages;

    private boolean featured;
    private boolean isFuture;

    @Min(value = 1, message = "{course.places.min}", groups = SequenceValidation.Basic.class)
    private int places;

    @NotNull(message = "{course.price.required}", groups = SequenceValidation.Basic.class)
    @Positive(message = "{course.price.positive}", groups = SequenceValidation.Advanced.class)
    private Long price;

    @Min(value = 0, message = "{course.discount.min}", groups = SequenceValidation.Advanced.class)
    private Long discount;

    @NotBlank(message = "{course.description.required}", groups = SequenceValidation.Basic.class)
    private String description;

    // @NotNull(message = "{course.instructor.required}", groups = SequenceValidation.Basic.class)
    private Long instructor;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate startDate;              // <-- accepts "YYYY-MM-DD" from Angular
    private String courseType;
}
