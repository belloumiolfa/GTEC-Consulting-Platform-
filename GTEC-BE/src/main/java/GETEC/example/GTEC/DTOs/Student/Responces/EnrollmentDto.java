package GETEC.example.GTEC.DTOs.Student.Responces;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class EnrollmentDto {
    private Long studentId;
    private String firstName;
    private String lastName;
    private String email;
    private String location;
    private String photo;        // student photo URL

    private Long courseId;
    private String courseTitle;

    private Integer courseProgress; // 0..100 for this course
    private LocalDateTime joinedAt;

    private BigDecimal amountPaid;  // how much the student paid for this enrollment
    private String enrollmentStatus; // OPTIONAL: Status enum name if useful
}
