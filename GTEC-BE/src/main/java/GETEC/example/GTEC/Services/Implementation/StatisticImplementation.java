package GETEC.example.GTEC.Services.Implementation;

import GETEC.example.GTEC.DTOs.Statistics.*;
import GETEC.example.GTEC.Entities.StudentCourse;
import GETEC.example.GTEC.Enums.Status;
import GETEC.example.GTEC.Repositories.*;
import GETEC.example.GTEC.Services.StatisticService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor

public class StatisticImplementation implements StatisticService {
    private final StudentRepository studentRepository;
    private final InstructorRepository instructorRepository;
    private final CourseRepository courseRepository;
    private final StudentCourseRepository studentCourseRepository;

    @Override
    public DashboardResponse getDashboard(Locale locale) {

        // 1️⃣ BASIC STATISTICS
        BasicStatDTO basicStat = new BasicStatDTO(
                studentRepository.count(),
                instructorRepository.count(),
                courseRepository.count(),
                courseRepository.countByIsFutureFalse()
        );

        // 2️⃣ COURSE STATISTICS
        CourseStatDTO courseStat = new CourseStatDTO(
                courseRepository.count(),
                courseRepository.countByIsFutureFalse(),
                courseRepository.countByIsFutureTrue()
        );

        // 3️⃣ TOP 5 INSTRUCTORS
        List<TopInstructorDTO> topInstructors =
                instructorRepository.findTopInstructors()
                        .stream()
                        .limit(5)
                        .map(r -> new TopInstructorDTO(
                                (Long) r[0],               // instructor id
                                (String) r[1],             // firstName
                                (String) r[2],             // lastName
                                (String) r[3],             // photo url
                                ((Long) r[4]).intValue()   // number of courses
                        ))
                        .toList();

        // 4️⃣ LAST 5 STUDENT REGISTRATIONS ✅
                List<NewInscriptionDTO> newInscriptions =
                        studentRepository.findTop5ByOrderByCreatedAtDesc()
                                .stream()
                                .map(s -> new NewInscriptionDTO(
                                        s.getId(),
                                        s.getFirstName(),
                                        s.getLastName(),
                                        s.getEmail(),
                                        s.getCreatedAt().toLocalDateTime().toLocalDate()
                                ))
                                .toList();

        // 5️⃣ LAST 5 PENDING DEMANDS ✅
        List<RecentRequestDTO> recentRequests =
                instructorRepository.findTop5ByStatusOrderByCreatedAtDesc(Status.PENDING.name())
                        .stream()
                        .map(d -> new RecentRequestDTO(
                                d.getId(),
                                d.getFirstName(),
                                d.getLastName(),
                                d.getProfession(),
                                d.getCreatedAt().toLocalDateTime().toLocalDate()
                        ))
                        .toList();

        return new DashboardResponse(
                basicStat,
                courseStat,
                topInstructors,
                newInscriptions,
                recentRequests

        );
    }

    @Override
    public CourseStatDTO getDashboardCourse(Locale locale) {
        LocalDate today = LocalDate.now();

        CourseStatDTO dto = new CourseStatDTO();

        dto.setAllCourses(courseRepository.count());
        dto.setCurrentCourses(
                courseRepository.countByStartDateLessThanEqual(today)
        );
        dto.setFutureCourses(
                courseRepository.countByStartDateGreaterThan(today)
        );

        return dto;
    }

    @Override
    public AboutStat getDashboardAbout(Locale locale) {
        return AboutStat.builder()
                .totalStudent(studentRepository.count())
                .totalInstructor(instructorRepository.count())
                .totalCourse(courseRepository.count())
                .build();
    }
    @Override
    public StudentCourseCountDTO getStudentCourseCount(Long studentId, Locale locale) {

        List<StudentCourse> enrolled =
                studentCourseRepository.findByStudent_Id(studentId);

        long completed =
                studentCourseRepository.countByStudent_IdAndEnrollmentStatus(
                        studentId,
                        Status.COMPLETED
                );
        System.out.println("Student id  = " + studentId);

        System.out.println("ENROLLED COURSES = " + enrolled);
        System.out.println("COMPLETED COURSES = " + completed);

        return new StudentCourseCountDTO(enrolled.size(), completed);
    }

}

/*
        // 6️⃣ EARNING CHART
        List<String> months = List.of(
                "Janv", "Févr", "Mars", "Avr", "Mai", "Juin",
                "Juil", "Août", "Sept", "Oct", "Nov", "Déc"
        );

        BigDecimal[] values = new BigDecimal[12];
        for (int i = 0; i < 12; i++) {
            values[i] = BigDecimal.ZERO;
        }

        List<Object[]> results =
                studentCourseRepository.sumMonthlyEarnings(Status.APPROVED.name());

        for (Object[] row : results) {
            int month = (Integer) row[0]; // 1..12
            BigDecimal sum = (BigDecimal) row[1];
            values[month - 1] = sum;
        }

  new EarningChartDTO(
                        months,
                        List.of(values)
                )
* */
