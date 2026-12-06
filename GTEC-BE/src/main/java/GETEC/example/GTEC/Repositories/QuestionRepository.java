package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Question;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionRepository extends JpaRepository<Question, Long> {
}
