package GETEC.example.GTEC.DTOs.Student;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class EnrolledStudents {
    private Long id;
    private String firstName;
    private String lastName;
    private String location;
    private String photo;
    private String email ;
    private Long payment ;
    private String status;
    private Timestamp createdAt;
    private Timestamp updatedAt;
}
