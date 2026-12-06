package GETEC.example.GTEC.DTOs.Course.Requests;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class MediaData {
    private String link;
    private String type;     // "image", "video", or "link"
    private String title;
    private String fileKey;  // must match MultipartFile.getOriginalFilename()
}
