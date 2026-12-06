package GETEC.example.GTEC.DTOs.Instructor.Responses;

import GETEC.example.GTEC.Entities.Education;
import GETEC.example.GTEC.Entities.Experience;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;
import java.util.List;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor

public class InstructorResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String profession;
    private String email;
    private String phone;
    private String resume;
    private String status;
    private String gender;
    private String address;
    private String photo;
    private List<Education> education; // or a slim DTO
    private List<Experience> experiences; // or a slim DTO
    private List<String> skills;
    private List<Long> coursesId;      // e.g., [1,2,3]
    private Integer courses;           // count
    private Integer students;
    private Timestamp createdAt;
    private Timestamp updatedAt;
}
