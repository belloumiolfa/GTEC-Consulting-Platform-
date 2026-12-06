package GETEC.example.GTEC.DTOs.Statistics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data


public class AboutStat {
    private long totalStudent;
    private long totalInstructor;
    private long totalCourse;
}
