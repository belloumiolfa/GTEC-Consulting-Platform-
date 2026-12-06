package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Course;
import GETEC.example.GTEC.Entities.Demand;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DemandRepository extends JpaRepository<Demand, Long> {
    List<Demand> findTop5ByOrderByCreatedAtDesc();

}
