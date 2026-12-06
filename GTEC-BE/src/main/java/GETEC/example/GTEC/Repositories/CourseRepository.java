package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Chapter;
import GETEC.example.GTEC.Entities.Course;
import GETEC.example.GTEC.Enums.Status;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {
    // Useful when you want to avoid N+1 for details pages
    @EntityGraph(attributePaths = {
            "mediaList",
            "chapters",
            "chapters.lessons",
            "chapters.lessons.media",
            "instructor",
            "enrollments",
            "enrollments.student"
    })
    Optional<Course> findById(Long id);
    @Query("""
        select c.instructor.id, count(distinct sc.student.id)
        from Course c
        left join c.enrollments sc
        where c.instructor.id in :instructorIds
          and (c.status is null or c.status <> :inactive)
        group by c.instructor.id
    """)
    List<Object[]> countUniqueStudentsByInstructorIds(
            @Param("instructorIds") List<Long> instructorIds,
            @Param("inactive") Status inactive
    );
    long countByIsFutureFalse();
    long countByIsFutureTrue();
    long countByStartDateLessThanEqual(LocalDate date);

    long countByStartDateGreaterThan(LocalDate date);

}
