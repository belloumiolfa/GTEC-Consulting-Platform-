package GETEC.example.GTEC.DTOs.Course;

// CourseDetails.java
import GETEC.example.GTEC.DTOs.Course.Responcecs.*;
import GETEC.example.GTEC.Entities.Student;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class CourseDetails {
    private Long id;
    private CourseResponse courseData;
    private List<MediaResponse> mediaList;
    private List<ChapterResponse> chapters;
    private List<QuestionResponse> questions;
    private CourseInfoResponse courseInfos;

    private String createdAt;
    private String updatedAt;


}
