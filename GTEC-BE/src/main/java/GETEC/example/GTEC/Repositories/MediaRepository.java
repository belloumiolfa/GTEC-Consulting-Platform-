package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Media;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface MediaRepository extends JpaRepository<Media, Long> {
    @Query("select m from Media m where m.course.id = :courseId")
    List<Media> findByCourseId(Long courseId);

    // Type values expected: "image" / "video" / "link"
    @Query("select m from Media m where m.course.id = :courseId and lower(m.type) = lower(:type)")
    Optional<Media> findByCourseIdAndType(Long courseId, String type);

    boolean existsByTypeAndUrl(String profile, String pictureUrl);

    Optional<Media> findByTypeAndUrl(String profile, String pictureUrl);
}
