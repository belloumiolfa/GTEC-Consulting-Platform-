package GETEC.example.GTEC.DTOs;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class Success<T> {
    private int code;
    private String message;
    private Long entityId;
    private T data;

}
