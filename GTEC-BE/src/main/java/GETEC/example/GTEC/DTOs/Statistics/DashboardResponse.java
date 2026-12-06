package GETEC.example.GTEC.DTOs.Statistics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class DashboardResponse {
    private BasicStatDTO basicStat;
    private CourseStatDTO courseStat;
    private List<TopInstructorDTO> topInstructors;
    private List<NewInscriptionDTO> newInscriptions;
    private List<RecentRequestDTO> recentRequests;
  //  private EarningChartDTO earningChart;


}
