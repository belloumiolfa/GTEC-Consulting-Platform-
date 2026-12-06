package GETEC.example.GTEC.DTOs.Course.Requests;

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

public class QuestionData {
    @NotBlank(message = "{question.title.required}", groups = SequenceValidation.Basic.class)
    @Size(max = 255, message = "{question.title.size}", groups = SequenceValidation.Advanced.class)
    private String content;

    @NotBlank(message = "{question.content.required}", groups = SequenceValidation.Basic.class)
    private String answer;

}
