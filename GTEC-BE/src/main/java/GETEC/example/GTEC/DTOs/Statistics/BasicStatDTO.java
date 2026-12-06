package GETEC.example.GTEC.DTOs.Statistics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class BasicStatDTO {
    private long students;
    private long instructors;
    private long courses;
    private long currentCourses;

}
