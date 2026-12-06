package GETEC.example.GTEC.DTOs.Instructor.Responses;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
public class  RequestResponse {
    private Long id ;

    private String firstName;
    private String lastName;
    private String profession;
    private String email;
    private String phone ;
    private String resume ;
    private String status;
    private String photo;

    private int students;
    private int courses;

    private Timestamp createdAt;
    private Timestamp updatedAt ;

}
