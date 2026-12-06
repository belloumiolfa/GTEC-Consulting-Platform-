package GETEC.example.GTEC.Services;

import GETEC.example.GTEC.DTOs.Student.Requests.StudentData;
import GETEC.example.GTEC.DTOs.Student.Responces.EnrollmentDto;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.DTOs.User.PasswordData;

import java.util.List;
import java.util.Locale;

public interface StudentServices {
    Success saveProfile(StudentData studentData,Long userId,Locale locale);
    Success getProfile(Long userId, Locale locale);
    Success updatePassword(PasswordData passwordData, Locale locale);
    Success updateEnrollmentStatus(Long studentId, Long courseId, String status, Locale locale);
    Success deleteStudent(Long studentId, Locale locale);
    Success<List<EnrollmentDto>> getEnrollmentsByCourse(Long courseId, Locale locale);
    Success getAllEnrollments(Locale locale);
    Success getStudents(Locale locale);
    Success getStudentEnrollments(Long studentId,Locale locale);

    // favorite
    Success addCourseToFavorites(Long studentId, Long courseId, Locale locale);
    Success removeCourseFromFavorites(Long studentId, Long courseId, Locale locale);
    Success listFavoriteCourses(Long studentId, Locale locale);
}
