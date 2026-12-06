package GETEC.example.GTEC.Services.Implementation;

import GETEC.example.GTEC.Services.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.MessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FileStorageImplementation implements FileStorageService {

    private static final String UPLOAD_BASE_DIR = "uploads/media";
    private final Path baseUploadDir = Paths.get(UPLOAD_BASE_DIR);
    private final MessageSource messageSource;

    @Override
    public String store(MultipartFile file, Long id, String  folder, Locale locale) {
        try {
            String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
            String extension = originalFilename.substring(originalFilename.lastIndexOf('.') + 1);
            String storedFilename = UUID.randomUUID() + "." + extension;

            Path courseUploadDir = baseUploadDir.resolve(folder + id);
            Files.createDirectories(courseUploadDir);

            Path targetPath = courseUploadDir.resolve(storedFilename);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            return "/uploads/media/" +folder+ id + "/" + storedFilename;

        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    messageSource.getMessage("failed.store.file", null, locale)
            );
        }
    }

    @Override
    public void delete(String filePath, Locale locale) {
        try {
            if (filePath == null || filePath.isBlank()) {
                return; // Nothing to delete
            }

            // Convert web-accessible path to actual file system path
            String relativePath = filePath.replaceFirst("^/uploads/", "uploads/");
            Path pathToDelete = Paths.get(relativePath).normalize().toAbsolutePath();

            // Optional: Prevent deleting outside upload dir for safety
            if (!pathToDelete.startsWith(baseUploadDir.toAbsolutePath())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        messageSource.getMessage("invalid.file.path", null, locale)
                );
            }

            Files.deleteIfExists(pathToDelete);

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    messageSource.getMessage("failed.delete.file", null, locale)
            );
        }
    }
}
