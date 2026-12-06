package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.CompositKeys.StudentCourseId;
import GETEC.example.GTEC.Entities.StudentCourse;
import GETEC.example.GTEC.Enums.Status;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.awt.print.Pageable;
import java.util.List;
import java.util.Optional;

public interface StudentCourseRepository extends JpaRepository<StudentCourse, Long> {
    boolean existsById(StudentCourseId id);

    @Modifying
    @Query("delete from StudentCourse sc where sc.course.id = :courseId")
    void deleteByCourseId(Long courseId);

    List<StudentCourse> findByCourse_Id(Long courseId);

    List<StudentCourse> findByStudent_Id(Long studentId);

    Optional<StudentCourse> findById(StudentCourseId id);
    @Transactional
    @Modifying
    @Query("delete from StudentCourse sc where sc.id.studentId = :studentId")

    void deleteByStudentId(Long studentId);

    /*@Query("""
           select count(sl) 
           from StudentLesson sl 
           where sl.student.id = :studentId 
             and sl.completed = true 
             and sl.lesson.course.id in :courseIds
           """)
    int countCompletedLessonsInCourses(@Param("studentId") Long studentId,
                                       @Param("courseIds") List<Long> courseIds);*/

    @Query("""
        SELECT sc.student.id,
               sc.student.firstName,
               sc.student.lastName,
               sc.course.title,
               sc.joinedAt
        FROM StudentCourse sc
        ORDER BY sc.joinedAt DESC
    """)
    List<Object[]> findLatestInscriptions();

    @Query("""
    SELECT MONTH(sc.joinedAt), COALESCE(SUM(sc.amountPaid), 0)
    FROM StudentCourse sc
    WHERE sc.enrollmentStatus = :status
    GROUP BY MONTH(sc.joinedAt)
    ORDER BY MONTH(sc.joinedAt)
""")
    List<Object[]> sumMonthlyEarnings(@Param("status") String status);

    // 🔹 Total enrolled courses
    long countByStudent_Id(Long studentId);

    // 🔹 Total completed courses
    long countByStudent_IdAndEnrollmentStatus(
            Long studentId,
            Status enrollmentStatus
    );

 }

