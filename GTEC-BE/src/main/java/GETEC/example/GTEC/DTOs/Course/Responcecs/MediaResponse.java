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

public class MediaResponse {
    private Long id;
    private String type;
    private String url;
    private String title;

    private Timestamp createdAt;
    private Timestamp updatedAt;

}
