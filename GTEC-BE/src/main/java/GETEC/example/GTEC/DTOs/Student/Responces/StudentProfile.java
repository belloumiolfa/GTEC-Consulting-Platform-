package GETEC.example.GTEC.DTOs.Student.Responces;

import GETEC.example.GTEC.Enums.Status;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class StudentProfile {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String photo;
    private String location;
    private String resume;
    private List<String> education;
    private Status applicationStatus;

    private String facebook ;
    private String instagram ;
    private String twitter ;
    private String youtube ;

}
