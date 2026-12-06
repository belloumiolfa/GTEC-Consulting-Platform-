package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LessonRepository extends JpaRepository<Lesson, Long> {
    @Query("select coalesce(max(l.orderNumber), 0) from Lesson l where l.chapter.id = :chapterId")
    Optional<Integer> findMaxOrderNumberByChapterId(Long chapterId);

    // Total lessons across a list of courses
    @Query("""
           select count(l)
           from Lesson l
           where l.chapter.course.id in :courseIds
           """)
    long countByCourseIds(@Param("courseIds") List<Long> courseIds);

    // Total lessons in one course
    @Query("""
           select count(l)
           from Lesson l
           where l.chapter.course.id = :courseId
           """)
    long countByCourseId(@Param("courseId") Long courseId);

    // IDs of lessons in one course
    @Query("""
           select l.id
           from Lesson l
           where l.chapter.course.id = :courseId
           """)
    List<Long> findLessonIdsByCourseId(@Param("courseId") Long courseId);

    // (Optional) Pairs of [courseId, lessonId] for multiple courses
    @Query("""
           select l.chapter.course.id, l.id
           from Lesson l
           where l.chapter.course.id in :courseIds
           """)
    List<Object[]> findLessonIdsGroupedByCourse(@Param("courseIds") List<Long> courseIds);

 }
