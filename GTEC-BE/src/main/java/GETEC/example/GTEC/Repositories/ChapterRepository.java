package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Chapter;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChapterRepository extends JpaRepository<Chapter, Long> {
    List<Chapter> findByCourse_Id(Long courseId);

}
