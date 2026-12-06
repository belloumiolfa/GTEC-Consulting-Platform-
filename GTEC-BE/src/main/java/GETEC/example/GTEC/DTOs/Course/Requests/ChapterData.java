package GETEC.example.GTEC.DTOs.Course.Requests;

import GETEC.example.GTEC.Validations.SequenceValidation;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class ChapterData {
    @NotBlank(message = "{chapter.name.required}", groups = SequenceValidation.Basic.class)
    private String name;

    private String description;

    @Positive(message = "{chapter.order.positive}", groups = SequenceValidation.Advanced.class)
    private Integer orderNumber;

}
