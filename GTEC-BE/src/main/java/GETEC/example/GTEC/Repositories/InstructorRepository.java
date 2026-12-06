package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Course;
import GETEC.example.GTEC.Entities.Demand;
import GETEC.example.GTEC.Entities.Instructor;
import GETEC.example.GTEC.Entities.Media;
import GETEC.example.GTEC.Enums.Status;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.awt.print.Pageable;
import java.util.List;
import java.util.Optional;

public interface InstructorRepository extends JpaRepository<Instructor, Long> {

   /* @EntityGraph(attributePaths = {
            "photo",
            "courses",
            "courses.enrollments",
            "courses.enrollments.student",
            "courses.mediaList"
    })*/
    List<Instructor> findByStatus(String status);
   /* @EntityGraph(attributePaths = {
            "photo",
            "courses",
            "courses.enrollments",
            "courses.enrollments.student",
            "courses.mediaList"
    })*/
    List<Instructor> findAll();

  /*  @EntityGraph(attributePaths = {
            "photo",
            "courses",
            "courses.enrollments",
            "courses.enrollments.student",
            "courses.mediaList"
    })*/
    Optional<Instructor> findWithDetailsById(Long id);
    @Query("""
        SELECT i.id, i.firstName, i.lastName, i.photo.url, COUNT(c)
        FROM Instructor i
        LEFT JOIN i.courses c
        GROUP BY i.id, i.firstName, i.lastName, i.photo.url
        ORDER BY COUNT(c) DESC
    """)
    List<Object[]> findTopInstructors();
    List<Instructor> findTop5ByStatusOrderByCreatedAtDesc(String status);

}

