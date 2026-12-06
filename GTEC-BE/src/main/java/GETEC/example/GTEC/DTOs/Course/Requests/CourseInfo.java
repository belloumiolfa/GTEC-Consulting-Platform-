package GETEC.example.GTEC.DTOs.Course.Requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class CourseInfo {
    @NotEmpty(message = "{course.keywords.not.empty}")
    private List<@NotBlank(message = "{course.keyword.not.blank}") String> keywords;

    @NotBlank(message = "{course.msgToReview.not.blank}")
    private String msgToReview;
}
