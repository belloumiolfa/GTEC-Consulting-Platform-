package GETEC.example.GTEC.DTOs.Course.Responcecs;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class CourseInfoResponse {
     private List<String> keywords;
     private String msgToReview;

}
