package GETEC.example.GTEC.DTOs.Course.Responcecs;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;
import java.util.List;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class ChapterResponse {
    private Long id;
    private int code;

    private String name;
    private String description;
    private int orderNumber;

    private Timestamp createdAt;
    private Timestamp updatedAt;

    private String message;
    private List<LessonResponse> lessons;


}
