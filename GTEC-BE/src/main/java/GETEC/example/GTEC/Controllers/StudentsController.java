package GETEC.example.GTEC.Controllers;

import GETEC.example.GTEC.DTOs.Student.Requests.StudentData;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.DTOs.User.PasswordData;
import GETEC.example.GTEC.Services.StudentServices;
import GETEC.example.GTEC.Validations.SequenceValidation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Locale;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
@Validated
public class StudentsController {
    private final StudentServices studentServices;

    // ======================================= UserTreatment =======================================
    @GetMapping("/profile/{userId}")
    public ResponseEntity<Success> getProfile(
            @PathVariable Long userId, Locale locale) {
        Success response = studentServices.getProfile(userId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @GetMapping("/")
    public ResponseEntity<Success> getStudents(Locale locale) {
        Success response = studentServices.getStudents( locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @GetMapping("/enrollments/{courseId}")
    public ResponseEntity<Success> getEnrollmentsByCourse(@PathVariable Long courseId, Locale locale) {
        Success response = studentServices.getEnrollmentsByCourse(courseId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }
    @GetMapping("/enrollments")
    public ResponseEntity<Success> getAllEnrollments(Locale locale) {
        Success response = studentServices.getAllEnrollments( locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @PostMapping (value = "/profile/{userId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Success> saveProfile(
            @Validated(SequenceValidation.Ordered.class) @ModelAttribute StudentData studentData,
            @PathVariable Long userId, Locale locale) {
        Success response = studentServices.saveProfile(studentData,userId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @PutMapping (value = "/password")
    public ResponseEntity<Success> updatePassword(
            @Validated(SequenceValidation.Ordered.class) @RequestBody PasswordData passwordData,
          Locale locale) {
        Success response = studentServices.updatePassword(passwordData, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @PutMapping (value = "/enrollment-status/{studentId}/{courseId}")
    public ResponseEntity<Success> updateEnrollmentStatus(
            @PathVariable Long studentId,
            @PathVariable Long courseId,
            @RequestBody String status, Locale locale) {
        Success response = studentServices.updateEnrollmentStatus( studentId,  courseId,  status,  locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @DeleteMapping (value = "/{studentId}")
    public ResponseEntity<Success> deleteStudent(
            @PathVariable Long studentId , Locale locale) {
        Success response = studentServices.deleteStudent(studentId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }
    @GetMapping("/current-enrollments/{studentId}")
    public ResponseEntity<Success> getStudentEnrollments(@PathVariable Long studentId, Locale locale) {
        Success response = studentServices.getStudentEnrollments(studentId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }
    // favorite system
    @PutMapping("/favorites/{studentId}/{courseId}")
    public ResponseEntity<Success> addCourseToFavorites(@PathVariable Long studentId,@PathVariable Long courseId, Locale locale) {
        Success response = studentServices.addCourseToFavorites(studentId,courseId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @DeleteMapping("/favorites/{studentId}/{courseId}")
    public ResponseEntity<Success> removeCourseFromFavorites(@PathVariable Long studentId,@PathVariable Long courseId, Locale locale) {
        Success response = studentServices.removeCourseFromFavorites(studentId,courseId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }
    @GetMapping("/{studentId}/favorites")
    public ResponseEntity<Success> removeCourseFromFavorites(@PathVariable Long studentId , Locale locale) {
        Success response = studentServices.listFavoriteCourses(studentId  , locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }


}
