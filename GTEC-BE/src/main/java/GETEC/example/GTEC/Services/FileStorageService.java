package GETEC.example.GTEC.Services;

import org.springframework.web.multipart.MultipartFile;

import java.util.Locale;

public interface FileStorageService {
    String store(MultipartFile file, Long courseId, String  folder , Locale locale);

    void delete(String url,Locale locale);
}
