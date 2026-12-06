package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Message;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MessageRepository extends JpaRepository<Message, Long> {
}
