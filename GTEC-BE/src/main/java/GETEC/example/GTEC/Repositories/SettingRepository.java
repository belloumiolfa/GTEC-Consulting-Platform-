package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Setting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface SettingRepository extends JpaRepository<Setting, Long> {
    @Query("SELECT s FROM Setting s ORDER BY s.id ASC LIMIT 1")
    Optional<Setting> findFirst();

}
