package GETEC.example.GTEC.DTOs.Student.Responces;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class StudentCourseDto {

    private Long id;                // student id or enrollment id (depending on your mapping)
    private String status;          // enrollment status (e.g. ACTIVE, COMPLETED, etc.)

    private Long courseId;          // course id
    private String courseTitle;     // course title
    private String coursePhoto;

    private Integer courseProgress; // percentage (0–100)
    private int totalLessons;       // total lessons in course
    private int completedLessons;   // lessons completed

    private LocalDateTime joinedAt; // enrollment date (or use java.util.Date if preferred)
}
