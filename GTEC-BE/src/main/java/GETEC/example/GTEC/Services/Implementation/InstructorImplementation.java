package GETEC.example.GTEC.Services.Implementation;

import GETEC.example.GTEC.Configuration.Utils.JwtUtil;
import GETEC.example.GTEC.DTOs.Course.CourseDetails;
import GETEC.example.GTEC.DTOs.Course.Responcecs.CourseResponse;
import GETEC.example.GTEC.DTOs.Course.Responcecs.MediaResponse;
import GETEC.example.GTEC.DTOs.Instructor.Requests.InstructorData;
import GETEC.example.GTEC.DTOs.Instructor.Requests.InstructorRequest;
import GETEC.example.GTEC.DTOs.Instructor.Responses.InstructorResponse;
import GETEC.example.GTEC.DTOs.Instructor.Responses.RequestResponse;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.Entities.Course;
import GETEC.example.GTEC.Entities.Education;
import GETEC.example.GTEC.Entities.Experience;
import GETEC.example.GTEC.Entities.Instructor;
import GETEC.example.GTEC.Entities.Media;
import GETEC.example.GTEC.Entities.Student;
import GETEC.example.GTEC.Entities.StudentCourse;
import GETEC.example.GTEC.Entities.User;
import GETEC.example.GTEC.Enums.Role;
import GETEC.example.GTEC.Enums.Status;
import GETEC.example.GTEC.Repositories.CourseRepository;
import GETEC.example.GTEC.Repositories.InstructorRepository;
import GETEC.example.GTEC.Repositories.MediaRepository;
import GETEC.example.GTEC.Repositories.UserRepository;
import GETEC.example.GTEC.Services.FileStorageService;
import GETEC.example.GTEC.Services.InstructorServices;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.context.MessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InstructorImplementation implements InstructorServices {

    private final InstructorRepository instructorRepository;
    private final JwtUtil jwtUtils;
    private final MessageSource messageSource;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final FileStorageService fileStorageService;
    private final MediaRepository mediaRepository;

    // ------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------
    /** Extract the current authenticated user from JWT. */
    private User getCurrentUserOr404(Locale locale) {
        String jwt = jwtUtils.getJwtFromCurrentRequest();
        String username = jwtUtils.extractUsername(jwt);
        return userRepository.findByEmail(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, messageSource.getMessage("user.not.found", null, locale)));
    }

    /** Ensure the given user is ADMIN, else 403. */
    private void assertAdmin(User user, Locale locale) {
        boolean isAdmin = user.getRoles().stream().anyMatch(r -> r == Role.ADMIN);
        if (!isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    messageSource.getMessage("user.role.invalid", null, locale));
        }
    }

    /** Fetch an instructor or throw 404 with i18n message. */
    private Instructor getInstructorOr404(Long instructorId, Locale locale) {
        return instructorRepository.findById(instructorId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("instructor.not.found", null, locale)));
    }

    /** Treat null status as active; exclude INACTIVE. */
    private boolean isActiveCourse(Course c) {
        return c != null && (c.getStatus() == null || c.getStatus() != Status.INACTIVE);
    }

    /** Count unique students across provided courses via enrollments, only for active courses. */
    private int countUniqueStudentsOnActiveCourses(List<Course> courses) {
        if (courses == null || courses.isEmpty()) return 0;
        return (int) courses.stream()
                .filter(this::isActiveCourse)
                .map(Course::getEnrollments)
                .filter(Objects::nonNull)
                .flatMap(List::stream)
                .map(StudentCourse::getStudent)
                .filter(Objects::nonNull)
                .map(Student::getId)
                .distinct()
                .count();
    }

    private InstructorResponse toInstructorResponseBasic(Instructor instructor, int courses, int students) {
             return InstructorResponse.builder()
                    .id(instructor.getId())
                    .firstName(instructor.getFirstName())
                    .lastName(instructor.getLastName())
                    .profession(instructor.getProfession())
                    .email(instructor.getEmail())
                    .phone(instructor.getPhone())
                    .resume(instructor.getResume())
                    .status(instructor.getStatus())
                    .gender(instructor.getGender())
                    .address(instructor.getAddress())
                    .photo(instructor.getPhoto() != null ? instructor.getPhoto().getUrl() : null)
                    .education(instructor.getEducations())   // consider mapping to DTOs
                    .experiences(instructor.getExperiences()) // same here
                    .skills(instructor.getSkills())
                    .coursesId(instructor.getCourses() != null
                            ? instructor.getCourses().stream()
                            .map(Course::getId)
                            .toList()
                            : Collections.emptyList())
                    .courses(instructor.getCourses() != null
                            ? instructor.getCourses().size()
                            : 0)
                    .students(students)
                    .createdAt(instructor.getCreatedAt())
                    .updatedAt(instructor.getUpdatedAt())
                    .build();

    }

    private RequestResponse toRequestResponse(Instructor i) {
        return RequestResponse.builder()
                .id(i.getId())
                .firstName(i.getFirstName())
                .lastName(i.getLastName())
                .profession(i.getProfession())
                .email(i.getEmail())
                .photo(i.getPhoto() != null ? i.getPhoto().getUrl() : null)
                .status(i.getStatus())
                .phone(i.getPhone())
                .resume(i.getResume())
                .createdAt(i.getCreatedAt())
                .updatedAt(i.getUpdatedAt())
                .build();
    }

    // ------------------------------------------------------------
    // Services
    // ------------------------------------------------------------

    @Override
    @Transactional
    public Success<RequestResponse> createByRequest(InstructorRequest instructorRequest, Locale locale) {
        Instructor toSave = Instructor.builder()
                .firstName(instructorRequest.getFirstName())
                .lastName(instructorRequest.getLastName())
                .profession(instructorRequest.getProfession())
                .email(instructorRequest.getEmail())
                .phone(instructorRequest.getPhone())
                .resume(instructorRequest.getResume())
                .status(Status.PENDING.name())
                .build();

        Instructor saved = instructorRepository.save(toSave);

        return Success.<RequestResponse>builder()
                .code(HttpStatus.CREATED.value())
                .message(messageSource.getMessage("add.request.success", null, locale))
                .entityId(saved.getId())
                .data(RequestResponse.builder()
                        .id(saved.getId())
                        .firstName(saved.getFirstName())
                        .lastName(saved.getLastName())
                        .profession(saved.getProfession())
                        .build())
                .build();
    }

    @Override
    @Transactional
    public Success<List<RequestResponse>> getRequests(Locale locale) {
        // Prefer a repo method that filters by PENDING
        List<Instructor> pendingRequests = instructorRepository.findByStatus(Status.PENDING.name());

        List<RequestResponse> responses = pendingRequests.stream()
                .map(this::toRequestResponse)
                .toList();

        return Success.<List<RequestResponse>>builder()
                .code(HttpStatus.OK.value())
                .message(messageSource.getMessage("get.requests.success", null, locale))
                .data(responses)
                .build();
    }

    @Override
    @Transactional
    public Success<RequestResponse> acceptOrRejectRequest(Long requestId, String newStatus, Locale locale) {
        Instructor instructor = instructorRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        messageSource.getMessage("instructor.not.found", null, locale)
                ));

        Status parsed;
        try {
            parsed = Status.valueOf(Objects.requireNonNullElse(newStatus, "")
                    .toUpperCase(Locale.ROOT));
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    messageSource.getMessage("status.invalid", null, locale)
            );
        }

        instructor.setStatus(parsed.name());
        Instructor updated = instructorRepository.save(instructor);

        return Success.<RequestResponse>builder()
                .code(HttpStatus.OK.value())
                .message(messageSource.getMessage("update.status.request.success", null, locale))
                .entityId(updated.getId())
                .data(toRequestResponse(updated))
                .build();
    }

    @Override
    @Transactional
    public Success<List<InstructorResponse>> getAcceptedInstructors(Locale locale) {
        List<Instructor> accepted = instructorRepository.findByStatus(Status.APPROVED.name());

        List<InstructorResponse> responses = accepted.stream()
                .map(inst -> {
                    List<Course> courses = inst.getCourses();
                    int courseCount = (courses != null) ? courses.size() : 0;
                    int studentCount = countUniqueStudentsOnActiveCourses(courses);
                    return toInstructorResponseBasic(inst, courseCount, studentCount);
                })
                .toList();

        return Success.<List<InstructorResponse>>builder()
                .code(HttpStatus.OK.value())
                .message(messageSource.getMessage("fetch.accepted.requests.success", null, locale))
                .data(responses)
                .build();
    }

    @Override
    @Transactional
    public Success<InstructorResponse> getAcceptedInstructorById(Long instructorId, Locale locale) {
        Instructor instructor = instructorRepository.findById(instructorId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        messageSource.getMessage("instructor.not.found", null, locale)
                ));

        List<Course> activeCourses = Optional.ofNullable(instructor.getCourses())
                .orElse(List.of()).stream()
                .filter(this::isActiveCourse)
                .toList();

        List<Long> courseIds = activeCourses.stream()
                .map(Course::getId)
                .filter(Objects::nonNull)
                .toList();

        int studentCount = countUniqueStudentsOnActiveCourses(activeCourses);

        InstructorResponse response = InstructorResponse.builder()
                .id(instructor.getId())
                .firstName(instructor.getFirstName())
                .lastName(instructor.getLastName())
                .profession(instructor.getProfession())
                .email(instructor.getEmail())
                .phone(instructor.getPhone())
                .resume(instructor.getResume())
                .status(instructor.getStatus())
                .gender(instructor.getGender())
                .address(instructor.getAddress())
                .photo(instructor.getPhoto() != null ? instructor.getPhoto().getUrl() : null)
                .education(instructor.getEducations())   // now List<Education>
                .experiences(instructor.getExperiences())
                .skills(instructor.getSkills())          // @ElementCollection
                .coursesId(courseIds)
                .students(studentCount)
                .courses(instructor.getCourses() != null ? instructor.getCourses().size() : 0)
                .createdAt(instructor.getCreatedAt())
                .updatedAt(instructor.getUpdatedAt())
                .build();

        return Success.<InstructorResponse>builder()
                .code(HttpStatus.OK.value())
                .entityId(instructor.getId())
                .message(messageSource.getMessage("fetch.accepted.request.success", null, locale))
                .data(response)
                .build();
    }

    @Override
    @Transactional
    public Success saveInstructor(Long instructorId, InstructorData data, MultipartFile photo, Locale locale) {
        final boolean isNew = (instructorId == null);

        Instructor instructor = isNew
                ? new Instructor()
                : instructorRepository.findById(instructorId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("instructor.not.found", null, locale)));

        if (isNew) {
            instructor.setStatus(Status.APPROVED.name()); // or PENDING, depending on your flow
        }

        // Basic fields
        instructor.setFirstName(data.getFirstName());
        instructor.setLastName(data.getLastName());
        instructor.setProfession(data.getProfession());
        instructor.setEmail(data.getEmail());
        instructor.setPhone(data.getPhone());
        instructor.setResume(data.getResume());
        instructor.setGender(data.getGender());
        instructor.setAddress(data.getAddress());

        // Skills
        if (instructor.getSkills() == null) {
            instructor.setSkills(new ArrayList<>());
        } else {
            instructor.getSkills().clear();
        }
        if (data.getSkills() != null) {
            instructor.getSkills().addAll(
                    data.getSkills().stream()
                            .map(String::trim)
                            .filter(s -> !s.isBlank())
                            .collect(Collectors.toList())
            );
        }

        // Photo (optional)

        if (photo != null && !photo.isEmpty()) {
            // 1) If creating, save first to get an ID we can use in the folder path.
            if (isNew || instructor.getId() == null) {
                instructor = instructorRepository.save(instructor);
            }

            Long iid = instructor.getId();
            String folder = "profile/instructor" + iid;

            // 2) If updating, remove old photo (file + DB row) first.
            Media old = instructor.getPhoto();
            if (old != null) {
                try {
                    fileStorageService.delete(old.getUrl(), locale); // if you have delete(url, locale)
                } catch (Exception ignored) {}
                mediaRepository.delete(old);
                instructor.setPhoto(null);
            }

            // 3) Store new file using the new signature
            String mediaUrl = fileStorageService.store(photo, iid, folder, locale);

            // 4) Create Media entity and attach
            String contentType = Optional.ofNullable(photo.getContentType()).orElse("image/*");
            Media newMedia = Media.builder()
                    .title("photo" + iid)
                    .type(contentType)
                    .url(mediaUrl)
                    .build();

            Media savedMedia = mediaRepository.save(newMedia);
            instructor.setPhoto(savedMedia);
        }

        // Replace child rows: Education
        if (instructor.getEducations() == null) {
            instructor.setEducations(new ArrayList<>());
        } else {
            instructor.getEducations().clear();
        }
        if (data.getEducation() != null) {
            for (InstructorData.EducationDto e : data.getEducation()) {
                Education edu = Education.builder()
                        .title(e.getTitle())
                        .institute(e.getInstitute())
                        .instructor(instructor)
                        .build();
                instructor.getEducations().add(edu);
            }
        }

        // Replace child rows: Experience
        if (instructor.getExperiences() == null) {
            instructor.setExperiences(new ArrayList<>());
        } else {
            instructor.getExperiences().clear();
        }
        if (data.getExperience() != null) {
            for (InstructorData.ExperienceDto e : data.getExperience()) {
                Experience exp = Experience.builder()
                        .title(e.getTitle())
                        .company(e.getCompany())
                        .years(e.getYears())
                        .instructor(instructor)
                        .build();
                instructor.getExperiences().add(exp);
            }
        }

        // Course assignment (single)
        if (data.getCourse() != null) {
            Instructor finalInstructor = instructor;
            courseRepository.findById(data.getCourse()).ifPresent(course -> {
                Instructor prev = course.getInstructor();
                if (prev != null && !Objects.equals(prev.getId(), finalInstructor.getId()) && prev.getCourses() != null) {
                    prev.getCourses().remove(course);
                }
                course.setInstructor(finalInstructor);
                if (finalInstructor.getCourses() != null && !finalInstructor.getCourses().contains(course)) {
                    finalInstructor.getCourses().add(course);
                }
            });
        }

        Instructor saved = instructorRepository.save(instructor);

        Map<String, Object> response = Map.of(
                "id", saved.getId(),
                "firstName", saved.getFirstName(),
                "lastName", saved.getLastName()
        );

        return Success.builder()
                .code(HttpStatus.OK.value())
                .message(messageSource.getMessage("instructor.save.success", null, locale))
                .entityId(saved.getId())
                .data(response)
                .build();
    }

    @Override
    @Transactional
    public Success<List<CourseDetails>> getInstructorCourse(Long instructorId, Locale locale) {
        Instructor instructor = instructorRepository.findById(instructorId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("instructor.not.found", null, locale)));

        List<Course> courses = Optional.ofNullable(instructor.getCourses()).orElse(List.of());

        List<CourseDetails> courseDetailsList = courses.stream()
                .map(course -> {
                    CourseResponse courseData = CourseResponse.builder()
                            .title(course.getTitle())
                            .shortDescription(course.getShortDescription())
                            .category(course.getCategory() != null ? course.getCategory().getLabel(messageSource, locale) : null)
                            .level(course.getLevel() != null ? course.getLevel().getLabel(messageSource, locale) : null)
                            .places(course.getPlaces())
                            .build();

                    List<MediaResponse> mediaList = Optional.ofNullable(course.getMediaList()).orElse(List.of())
                            .stream()
                            .filter(media -> "image".equalsIgnoreCase(media.getType()))
                            .map(media -> MediaResponse.builder()
                                    .id(media.getId())
                                    .type(media.getType())
                                    .url(media.getUrl())
                                    .build())
                            .toList();

                    return CourseDetails.builder()
                            .id(course.getId())
                            .courseData(courseData)
                            .mediaList(mediaList)
                            .createdAt(String.valueOf(course.getCreatedAt()))
                            .updatedAt(String.valueOf(course.getUpdatedAt()))
                            .build();
                })
                .toList();

        return Success.<List<CourseDetails>>builder()
                .code(HttpStatus.OK.value())
                .entityId(instructor.getId())
                .message(messageSource.getMessage("get.all.courses.success", null, locale))
                .data(courseDetailsList)
                .build();
    }

    @Override
    @Transactional
    public Success<MediaResponse> changePhoto(Long instructorId, MultipartFile file, Locale locale) {
        // Auth (kept as in your code)
        String jwt = jwtUtils.getJwtFromCurrentRequest();
        String username = jwtUtils.extractUsername(jwt);

        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        messageSource.getMessage("user.not.found", null, locale)
                ));

        if (user.getRoles().stream().noneMatch(role -> role == Role.ADMIN)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    messageSource.getMessage("user.role.invalid", null, locale)
            );
        }

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    messageSource.getMessage("file.empty", null, locale));
        }

        String contentType = Optional.ofNullable(file.getContentType()).orElse("");
        if (!contentType.startsWith("image/")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    messageSource.getMessage("file.not.image", null, locale));
        }

        Instructor instructor = instructorRepository.findById(instructorId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("instructor.not.found", null, locale)));

        // Delete old media (file + row)
        Media old = instructor.getPhoto();
        if (old != null) {
            try {
                fileStorageService.delete(old.getUrl(), locale);
            } catch (Exception ignored) {}
            mediaRepository.delete(old);
        }

        // Store new
        String mediaUrl = fileStorageService.store(file, instructorId, "profile", locale);

        Media newMedia = Media.builder()
                .title("photo" + instructorId)
                .type(contentType)
                .url(mediaUrl)
                .build();

        Media savedMedia = mediaRepository.save(newMedia);
        instructor.setPhoto(savedMedia);
        instructorRepository.save(instructor);

        return Success.<MediaResponse>builder()
                .code(HttpStatus.CREATED.value())
                .entityId(instructor.getId())
                .message(messageSource.getMessage("photo.update.success", null, locale))
                .data(MediaResponse.builder()
                        .id(savedMedia.getId())
                        .type(savedMedia.getType())
                        .url(savedMedia.getUrl())
                        .build())
                .build();
    }

    @Override
    public Success<RequestResponse> getRequestInstructorById(Long requestId, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Instructor instructor = getInstructorOr404(requestId, locale);

        return Success.<RequestResponse>builder()
                .code(200)
                .entityId(instructor.getId())
                .message(messageSource.getMessage("fetch.request.success", null, locale))
                .data(toRequestResponse(instructor))
                .build();
    }
}
