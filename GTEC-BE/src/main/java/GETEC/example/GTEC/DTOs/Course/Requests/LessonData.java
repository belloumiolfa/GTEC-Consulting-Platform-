package GETEC.example.GTEC.DTOs.Course.Requests;

import GETEC.example.GTEC.Validations.SequenceValidation;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class LessonData {
    @NotBlank(message = "{lesson.title.not.blank}", groups = SequenceValidation.Basic.class)
    private String title;

    @NotBlank(message = "{lesson.content.not.blank}", groups = SequenceValidation.Basic.class)
    private String content;

    @Positive(message = "{lesson.duration.positive}", groups = SequenceValidation.Basic.class)
    private int duration;

    private boolean access;

    @NotBlank(message = "{lesson.mediaType.not.blank}", groups = SequenceValidation.Basic.class)
    private String mediaType;           // "link", "image", "video"

    //@NotBlank(message = "{lesson.mediaUrl.not.blank}", groups = {SequenceValidation.Advanced.class})
    private String mediaUrl;            // for link type

    //@NotNull(message = "{lesson.mediaFile.not.null}", groups = {SequenceValidation.Advanced.class})
    private MultipartFile mediaFile;    // for image/video types


}
