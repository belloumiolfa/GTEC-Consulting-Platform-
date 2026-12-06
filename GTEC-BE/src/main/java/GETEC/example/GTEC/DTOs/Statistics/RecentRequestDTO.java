package GETEC.example.GTEC.DTOs.Statistics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class RecentRequestDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String profession;
    private LocalDate requestDate;

}
