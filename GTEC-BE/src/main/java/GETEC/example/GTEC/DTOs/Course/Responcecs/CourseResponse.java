package GETEC.example.GTEC.DTOs.Course.Responcecs;

import GETEC.example.GTEC.DTOs.Instructor.Responses.InstructorResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.Date;
import java.util.List;
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class CourseResponse {
    private String title;
    private String shortDescription;
    private String category;
    private String level;
    private List<String> languages;
    private boolean featured;
    private boolean future;
    private int places;
    private Long price;
    private Long discount;
    private String description;
    private InstructorResponse instructor;
    private LocalDate startDate;
    private String courseType;

    private List<Long> students;

}
