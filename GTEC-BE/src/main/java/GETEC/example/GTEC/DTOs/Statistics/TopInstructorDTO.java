package GETEC.example.GTEC.DTOs.Statistics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class TopInstructorDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String photoUrl;
    private int numberOfCourses;

}
