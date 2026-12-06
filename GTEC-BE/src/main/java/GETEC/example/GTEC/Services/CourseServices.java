package GETEC.example.GTEC.Services;

import GETEC.example.GTEC.DTOs.Course.CourseDetails;
import GETEC.example.GTEC.DTOs.Course.Requests.*;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.Entities.Course;

import java.util.List;
import java.util.Locale;

public interface CourseServices {
    CourseDetails toCourseDetails(Course course, Locale locale, boolean localizedLabels);

    Success create(CourseData createCourse, Locale locale);

    Success updateCourse(Long courseId, CourseData courseData, Locale locale);

    Success deleteCourse(Long courseId, Locale locale);

    Success addMedia(Long courseId, List<MediaData> mediaDataList,
                     List<org.springframework.web.multipart.MultipartFile> files, Locale locale);

    Success updateMedia(Long courseId, List<MediaData> mediaDataList,
                        List<org.springframework.web.multipart.MultipartFile> files, Locale locale);

    Success deleteMedia(Long mediaId, Locale locale);

    Success createChapter(Long courseId, ChapterData chapterData, Locale locale);

    Success updateChapter(Long chapterId, ChapterData chapterData, Locale locale);

    Success deleteChapter(Long chapterId, Locale locale);

    Success createLesson(Long chapterId, LessonData lessonData, Locale locale);

    Success updateLesson(Long lessonId, LessonData lessonData, Locale locale);

    Success deleteLesson(Long lessonId, Locale locale);

    Success saveAdditionalInfo(Long courseId, CourseInfo courseInfo, Locale locale);

    Success createQuestion(Long courseId, QuestionData questionData, Locale locale);

    Success updateQuestion(Long questionId, QuestionData questionData, Locale locale);

    Success deleteQuestion(Long questionId, Locale locale);

    Success<CourseDetails> getCourse(Long courseId, Locale locale);

    Success<List<CourseDetails>> getAllCourses(Locale locale);

    Success showCase(Long courseId, Locale locale);

    Success assignInstructorToCourse(Long instructorId, Long courseId, Locale locale);

    Success enrollStudentInCourse(Long userId, Long courseId, Locale locale);

    Success saveDemands(AskForCourse askForCourse, Locale locale);

    Success getDemands( Locale locale);
}
