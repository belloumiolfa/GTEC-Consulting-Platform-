package GETEC.example.GTEC.DTOs.Course.Responcecs;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@Data
@AllArgsConstructor
@NoArgsConstructor
public class CourseInDashboard {
    private Long id;
    private String image; // Use first image from mediaList or a default
    private String title;
    //private InstructorData instructor;
    private String category;
    private String level;
    private Long price;
    private boolean featured;
    private String createdAt;
    private String updatedAt;
}
