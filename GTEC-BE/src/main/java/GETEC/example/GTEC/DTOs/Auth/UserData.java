package GETEC.example.GTEC.DTOs.Auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;
import java.util.List;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class UserData {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private List<String> roles;
    private String photo;
    private boolean profileComplete;
    private Timestamp createdAt;
    private Timestamp updatedAt ;

}
