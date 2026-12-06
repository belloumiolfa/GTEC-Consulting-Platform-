package GETEC.example.GTEC.DTOs.Course.Responcecs;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class QuestionResponse {
    private Long id;
    private String content;
    private String answer;

    private Timestamp createdAt;
    private Timestamp updatedAt;

}
