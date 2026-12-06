package GETEC.example.GTEC.DTOs.Student.Responces;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;
import java.time.LocalDateTime;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class StudentInfo {
    private Long id;
    private String firstName;
    private String lastName;
    private String location;
    private String photo;
    private Integer courseProgress;
    private LocalDateTime joinedAt;
    private int totalCourses;

    private Timestamp createdAt;
    private Timestamp updatedAt;
}
