package GETEC.example.GTEC.Controllers;

import GETEC.example.GTEC.DTOs.Course.Requests.*;
import GETEC.example.GTEC.DTOs.Course.Responcecs.ChapterResponse;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.Services.CourseServices;
import GETEC.example.GTEC.Validations.SequenceValidation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
@Validated
public class CourseController {

    private final CourseServices courseServices;

    // 1. Create Course
    @PostMapping("/create")
    public ResponseEntity<Success> createCourse(
            @Validated(SequenceValidation.Ordered.class) @RequestBody CourseData courseData,
            Locale locale) {
        Success response = courseServices.create(courseData, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 2. Update Course
    @PutMapping("/{courseId}")
    public ResponseEntity<Success> updateCourse(@PathVariable Long courseId,
                                                @RequestBody CourseData courseData,
                                                Locale locale) {
        Success response = courseServices.updateCourse(courseId, courseData, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 3. Delete Course
    @DeleteMapping("/{courseId}")
    public ResponseEntity<Success> deleteCourse(@PathVariable Long courseId, Locale locale) {
        Success response = courseServices.deleteCourse(courseId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 4. Add Media
    @PostMapping("/media/{courseId}")
    public ResponseEntity<Success> addMedia(@PathVariable Long courseId,
                                            @RequestPart("mediaData") List<MediaData> mediaDataList,
                                            @RequestPart(value = "files", required = false) List<MultipartFile> files,
                                            Locale locale) {
        Success response = courseServices.addMedia(courseId, mediaDataList,files, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 5. Update Media
    @PutMapping("/media/{courseId}")
    public ResponseEntity<Success> updateMedia( @PathVariable Long courseId,
                                                @RequestPart("mediaData") List<MediaData> mediaDataList,
                                                @RequestPart(value = "files", required = false) List<MultipartFile> files,
                                                Locale locale) {
        Success response = courseServices.updateMedia(courseId, mediaDataList, files, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 6. Delete Media
    @DeleteMapping("/media/{mediaId}")
    public ResponseEntity<Success> deleteMedia(@PathVariable Long mediaId, Locale locale) {
        Success response = courseServices.deleteMedia(mediaId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 7. Create Chapter
    @PostMapping("/chapter/{courseId}")
    public ResponseEntity<Success> createChapter(@PathVariable Long courseId,
                                                         @RequestBody ChapterData chapterData,
                                                         Locale locale) {
        Success response = courseServices.createChapter(courseId, chapterData, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 8. Update Chapter
    @PutMapping("/chapter/{chapterId}")
    public ResponseEntity<Success> updateChapter(@PathVariable Long chapterId,
                                                 @RequestBody ChapterData chapterData,
                                                 Locale locale) {
        Success response = courseServices.updateChapter(chapterId, chapterData, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 9. Delete Chapter
    @DeleteMapping("/chapter/{chapterId}")
    public ResponseEntity<Success> deleteChapter(@PathVariable Long chapterId, Locale locale) {
        Success response = courseServices.deleteChapter(chapterId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 10. Create Lesson
    @PostMapping(value = "/lesson/{chapterId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Success> createLesson(
            @PathVariable Long chapterId,
            @ModelAttribute LessonData lessonData,
            Locale locale) {
        Success response = courseServices.createLesson(chapterId, lessonData, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 11. Update Lesson
    @PutMapping(value ="/lesson/{lessonId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Success> updateLesson(@PathVariable Long lessonId,
                                                @ModelAttribute LessonData lessonData,
                                                Locale locale) {
        Success response = courseServices.updateLesson(lessonId, lessonData, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 12. Delete Lesson
    @DeleteMapping("/lesson/{lessonId}")
    public ResponseEntity<Success> deleteLesson(@PathVariable Long lessonId, Locale locale) {
        Success response = courseServices.deleteLesson(lessonId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 13. Save Additional Info
    @PostMapping("/infos/{courseId}")
    public ResponseEntity<Success> saveAdditionalInfo(@PathVariable Long courseId,
                                                      @RequestBody CourseInfo courseInfo,
                                                      Locale locale) {
        Success response = courseServices.saveAdditionalInfo(courseId, courseInfo, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 14. Create Question
    @PostMapping("/question/{chapterId}")
    public ResponseEntity<Success> createQuestion(@PathVariable Long chapterId,
                                                  @RequestBody QuestionData questionData,
                                                  Locale locale) {
        Success response = courseServices.createQuestion(chapterId, questionData, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 15. Update Question
    @PutMapping("/question/{questionId}")
    public ResponseEntity<Success> updateQuestion(@PathVariable Long questionId,
                                                  @RequestBody QuestionData questionData,
                                                  Locale locale) {
        Success response = courseServices.updateQuestion(questionId, questionData, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // 16. Delete Question
    @DeleteMapping("/question/{questionId}")
    public ResponseEntity<Success> deleteQuestion(@PathVariable Long questionId, Locale locale) {
        Success response = courseServices.deleteQuestion(questionId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @GetMapping("/{courseId}")
    public ResponseEntity<Success> getCourse (@PathVariable Long courseId, Locale locale) {
        Success response = courseServices.getCourse (courseId, locale);
        return ResponseEntity.status(HttpStatus.OK)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // . showCase
    @PutMapping("/showCase/{courseId}")
    public ResponseEntity<Success> showCase (@PathVariable Long courseId, Locale locale) {
        Success response = courseServices.showCase(courseId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }
    // assign course to instructor
    @PostMapping("/instructors/assign/{instructorId}/{courseId}")
    public ResponseEntity<Success> assignInstructorToCourse(
            @Validated(SequenceValidation.Ordered.class) @PathVariable Long instructorId, @PathVariable Long courseId,
            Locale locale) {
        Success response = courseServices.assignInstructorToCourse(instructorId ,courseId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }
    @PostMapping("/enroll/{studentId}/{courseId}")
    public ResponseEntity<Success> enrollStudentInCourse(
            @Validated(SequenceValidation.Ordered.class) @PathVariable Long studentId, @PathVariable Long courseId,
            Locale locale) {
        Success response = courseServices.enrollStudentInCourse(studentId ,courseId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @GetMapping("/demands")
    public ResponseEntity<Success> getDemands ( Locale locale) {
        Success response = courseServices.getDemands( locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

}
