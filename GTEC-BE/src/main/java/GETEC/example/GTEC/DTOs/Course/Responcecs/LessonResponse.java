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

public class LessonResponse {
    private Long id;
    private String title;
    private String content;
    private int duration;
    private int orderNumber;
    private boolean access;
    private MediaResponse media;

    private Timestamp createdAt;
    private Timestamp updatedAt;

}
