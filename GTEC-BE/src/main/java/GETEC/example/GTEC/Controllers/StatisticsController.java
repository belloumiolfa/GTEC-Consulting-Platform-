package GETEC.example.GTEC.Controllers;

import GETEC.example.GTEC.DTOs.Statistics.AboutStat;
import GETEC.example.GTEC.DTOs.Statistics.CourseStatDTO;
import GETEC.example.GTEC.DTOs.Statistics.DashboardResponse;
import GETEC.example.GTEC.DTOs.Statistics.StudentCourseCountDTO;
import GETEC.example.GTEC.Services.StatisticService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Locale;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Validated

public class StatisticsController {
    private final StatisticService statisticService;

    @GetMapping("")
    public ResponseEntity<DashboardResponse> getDashboard (Locale locale) {
        DashboardResponse response = statisticService.getDashboard( locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @GetMapping("/course")
    public ResponseEntity<CourseStatDTO> getDashboardCourse (Locale locale) {
        CourseStatDTO response = statisticService.getDashboardCourse(locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @GetMapping("/about")
    public ResponseEntity<AboutStat> getDashboardAbout (Locale locale) {
        AboutStat response = statisticService.getDashboardAbout(locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }
    @GetMapping("/student/{id}")
    public ResponseEntity<StudentCourseCountDTO> getDashboardStudent (@PathVariable("id") Long studentId, Locale locale) {
        StudentCourseCountDTO response = statisticService.getStudentCourseCount(studentId,locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }


}
