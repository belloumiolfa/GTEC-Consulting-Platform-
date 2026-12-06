package GETEC.example.GTEC.Services;

import GETEC.example.GTEC.DTOs.Statistics.AboutStat;
import GETEC.example.GTEC.DTOs.Statistics.CourseStatDTO;
import GETEC.example.GTEC.DTOs.Statistics.DashboardResponse;
import GETEC.example.GTEC.DTOs.Statistics.StudentCourseCountDTO;

import java.util.Locale;

public interface StatisticService {
    DashboardResponse getDashboard(Locale locale);
    CourseStatDTO getDashboardCourse(Locale locale);
    AboutStat getDashboardAbout( Locale locale);

    StudentCourseCountDTO getStudentCourseCount(Long studentId, Locale locale);
}
