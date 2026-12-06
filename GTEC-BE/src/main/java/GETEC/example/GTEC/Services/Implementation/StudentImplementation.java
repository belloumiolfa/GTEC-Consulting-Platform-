package GETEC.example.GTEC.Services.Implementation;

import GETEC.example.GTEC.Configuration.Utils.JwtUtil;
import GETEC.example.GTEC.DTOs.Course.CourseDetails;
import GETEC.example.GTEC.DTOs.Student.Requests.StudentData;
import GETEC.example.GTEC.DTOs.Student.Responces.EnrollmentDto;
import GETEC.example.GTEC.DTOs.Student.Responces.StudentCourseDto;
import GETEC.example.GTEC.DTOs.Student.Responces.StudentInfo;
import GETEC.example.GTEC.DTOs.Student.Responces.StudentProfile;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.DTOs.User.PasswordData;
import GETEC.example.GTEC.Entities.*;
import GETEC.example.GTEC.Entities.CompositKeys.StudentCourseId;
import GETEC.example.GTEC.Enums.Status;
import GETEC.example.GTEC.Repositories.*;
import GETEC.example.GTEC.Services.CourseServices;
import GETEC.example.GTEC.Services.FileStorageService;
import GETEC.example.GTEC.Services.StudentServices;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.context.MessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class StudentImplementation implements StudentServices {

    private final MessageSource messageSource;
    private final StudentRepository studentRepository;
    private final FileStorageService fileStorageService;
    private final JwtUtil jwtUtils;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final LessonRepository lessonRepository;
    private final CourseRepository courseRepository;
    private final StudentCourseRepository studentCourseRepository;
    private final CourseServices courseServices;

    // =========================
    // Public API
    // =========================

    @Override
    @Transactional
    public Success<StudentProfile> saveProfile(StudentData studentData, Long userId, Locale locale) {
        Student student = findStudent(userId, locale);

        // photo
        updatePhotoIfProvided(student, studentData.getPhoto(), locale);

        // fields
        applyStudentFields(student, studentData);

        Student saved = studentRepository.save(student);
        StudentProfile dto = toStudentProfile(saved);

        return success(dto, HttpStatus.OK.value(),
                messageSource.getMessage("student.profile.updated", null, locale),
                saved.getId());
    }

    @Override
    @Transactional
    public Success<StudentProfile> getProfile(Long userId, Locale locale) {
        Student student = findStudent(userId, locale);

        System.out.print("*********************** "+student);

        return success(
                toStudentProfile(student),
                HttpStatus.OK.value(),
                messageSource.getMessage("student.profile.fetched", null, locale),
                student.getId()
        );
    }

    @Override
    @Transactional
    public Success<Void> updatePassword(PasswordData passwordData, Locale locale) {
        User user = getCurrentUserOr404(locale);
        String newPass = requireNonBlank(passwordData != null ? passwordData.getPassword() : null,
                "password.required", locale);

        user.setPassword(passwordEncoder.encode(newPass));
        userRepository.save(user);

        return successVoid(HttpStatus.OK.value(),
                messageSource.getMessage("password.updated", null, locale),
                user.getId());
    }

    @Override
    @Transactional
    public Success<Void> updateEnrollmentStatus(Long studentId, Long courseId, String status, Locale locale) {
        // parse & validate
        Status newStatus = parseStatus(status, "enrollment.status.invalid", locale);

        ensureStudentExists(studentId, locale);
        ensureCourseExists(courseId, locale);

        StudentCourse sc = findEnrollment(studentId, courseId, locale);

        sc.setEnrollmentStatus(newStatus);
        if (sc.getJoinedAt() == null) {
            sc.setJoinedAt(java.time.LocalDateTime.now());
        }
        studentCourseRepository.save(sc);

        return successVoid(
                HttpStatus.OK.value(),
                messageSource.getMessage("enrollment.status.updated",
                        new Object[]{studentId, courseId, newStatus.name()}, locale),
                courseId
        );
    }

    @Override
    @Transactional
    public Success<Void> deleteStudent(Long studentId, Locale locale) {
        Student student = findStudent(studentId, locale);

        // delete join rows first (prefer repository helper)
        if (!deleteEnrollmentsByStudentId(studentId)) {
            // fallback: unlink in memory
            unlinkEnrollmentsInMemory(student);
        }

        // optional: delete profile photo file
        deletePhotoFileQuietly(student, locale);

        studentRepository.delete(student);

        return successVoid(
                HttpStatus.OK.value(),
                messageSource.getMessage("student.delete.success", null, locale),
                studentId
        );
    }

    @Override
    @Transactional
    public Success<List<EnrollmentDto>> getEnrollmentsByCourse(Long courseId, Locale locale) {
        // Validate course
        Course course = courseRepository.findById(courseId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("course.not.found", null, locale)));

        // Prefetched (student, student.photo, course)
        List<StudentCourse> enrollments = studentCourseRepository.findByCourse_Id(courseId);

        // Precompute course lesson info for progress
        final long totalLessons = lessonRepository.countByCourseId(courseId);
        final Set<Long> lessonIds = totalLessons == 0
                ? Set.of()
                : new HashSet<>((Collection) lessonRepository.findLessonIdsByCourseId(courseId));
        List<EnrollmentDto> data = enrollments.stream()
                .map(sc -> toEnrollmentDto(sc, lessonIds, totalLessons))
                .toList();

        return Success.<List<EnrollmentDto>>builder()
                .code(HttpStatus.OK.value())
                .entityId(course.getId())
                .message(messageSource.getMessage("enrollment.course.list.success", null, locale))
                .data(data)
                .build();
    }

    @Override
    public Success getAllEnrollments(Locale locale) {
         // Prefetched (student, student.photo, course)
        List<StudentCourse> enrollments = studentCourseRepository.findAll();

        List<EnrollmentDto> data = enrollments.stream()
                .map(sc -> {
                    // Precompute course lesson info for progress
                    final long totalLessons = lessonRepository.countByCourseId(sc.getCourse().getId());
                    final Set<Long> lessonIds = totalLessons == 0
                            ? Set.of()
                            : new HashSet<>((Collection) lessonRepository.findLessonIdsByCourseId(sc.getCourse().getId()));

                    return toEnrollmentDto(sc, lessonIds, totalLessons);
                })
                .toList();

        return Success.<List<EnrollmentDto>>builder()
                .code(HttpStatus.OK.value())
                .message(messageSource.getMessage("enrollment.list.success", null, locale))
                .data(data)
                .build();
    }

    @Override
    @Transactional
    public Success<List<StudentInfo>> getStudents(Locale locale) {
        // You can replace with a fetch-join variant to avoid N+1 (see note below)
        List<Student> students = studentRepository.findAll();

        List<StudentInfo> data = students.stream()
                .map(this::toStudentInfo)
                .toList();

        return Success.<List<StudentInfo>>builder()
                .code(HttpStatus.OK.value())
                .message(messageSource.getMessage("students.list.success", null, locale))
                .data(data)
                .build();
    }

    @Override
    @Transactional
    public Success<List<StudentCourseDto>> getStudentEnrollments(Long studentId, Locale locale) {
        Student student = studentRepository.findById(studentId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("student.not.found", null, locale)));

        List<StudentCourseDto> data = Optional.ofNullable(student.getEnrollments())
                .orElse(Collections.emptyList())
                .stream()
                .map(en -> {
                    Course c = en.getCourse();

                    long totalLessons = (c == null) ? 0L : lessonRepository.countByCourseId(c.getId());
                    @SuppressWarnings("unchecked")
                    Set<Long> courseLessonIds =
                            (c == null || totalLessons == 0)
                                    ? Collections.emptySet()
                                    : new HashSet<>((Collection<Long>) lessonRepository.findLessonIdsByCourseId(c.getId()));

                    int completed = 0;
                    Set<Long> done = en.getCompletedLessonIds();
                    if (done != null && !done.isEmpty() && !courseLessonIds.isEmpty()) {
                        completed = (int) done.stream().filter(courseLessonIds::contains).count();
                    }

                    int progress = (totalLessons == 0)
                            ? 0
                            : (int) Math.round(100.0 * completed / (double) totalLessons);
                    String coursePhoto = null;
                    if (c != null && c.getMediaList() != null && !c.getMediaList().isEmpty()) {
                        coursePhoto = c.getMediaList().stream()
                                .filter(m -> m != null && m.getType() != null && m.getType().toLowerCase().startsWith("image"))
                                .map(Media::getUrl)
                                .findFirst()
                                .orElse(null);
                    }

                    return StudentCourseDto.builder()
                            .id(student.getId())
                            .status(en.getEnrollmentStatus() != null ? en.getEnrollmentStatus().name() : null)
                            .courseId(c != null ? c.getId() : null)
                            .courseTitle(c != null ? c.getTitle() : null)
                            .coursePhoto(coursePhoto)
                            .courseProgress(progress)
                            .totalLessons((int) totalLessons)
                            .completedLessons(completed)
                            .joinedAt(en.getJoinedAt())
                            .build();
                })
                .toList();

        return Success.<List<StudentCourseDto>>builder()
                .code(HttpStatus.OK.value())
                .entityId(student.getId())
                .message(messageSource.getMessage("enrollment.list.success", null, locale))
                .data(data)
                .build();
    }

    @Override
    @Transactional
    public Success addCourseToFavorites(Long studentId, Long courseId, Locale locale) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        messageSource.getMessage("user.not.found", null, locale)
                ));

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        messageSource.getMessage("course.not.found", null, locale)
                ));

        Set<Course> favorites = student.getFavoriteCourses();
        if (favorites.contains(course)) {
             return Success.builder()
                    .code(HttpStatus.OK.value())
                    .entityId(student.getId())
                    .message(messageSource.getMessage("favorite.already.added", null, locale))
                    .build();
        }

        favorites.add(course);
        studentRepository.save(student);

        return Success.builder()
                .code(HttpStatus.OK.value())
                .entityId(student.getId())
                .message(messageSource.getMessage("favorite.already.added", null, locale))
                .build();
    }

    @Override
    public Success removeCourseFromFavorites(Long studentId, Long courseId, Locale locale) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        messageSource.getMessage("user.not.found", null, locale)
                ));

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        messageSource.getMessage("course.not.found", null, locale)
                ));

        boolean removed = student.getFavoriteCourses().remove(course);
        if (!removed) {
             return Success.builder()
                    .code(HttpStatus.OK.value())
                    .entityId(student.getId())
                    .message(messageSource.getMessage("favorite.not.present", null, locale))
                    .build();
        }

        studentRepository.save(student);
        return Success.builder()
                .code(HttpStatus.OK.value())
                .entityId(student.getId())
                .message(messageSource.getMessage("favorite.not.present", null, locale))
                .build();
    }

    @Override
    public Success listFavoriteCourses(Long studentId, Locale locale) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        messageSource.getMessage("user.not.found", null, locale)
                ));

        List<Course> favorites = student.getFavoriteCourses()
                .stream()
                .toList();

        List<CourseDetails> data = favorites.stream()
                .map(c -> courseServices.toCourseDetails(c, locale, true)) // localized labels for listing
                .toList();

         return Success.builder()
                .code(HttpStatus.OK.value())
                .entityId(student.getId())
                .message(messageSource.getMessage("favorite.list.success", null, locale))
                 .data(data)
                .build();
    }

    // =========================
    // Helpers — lookups / validation
    // =========================

    private Student findStudent(Long id, Locale locale) {
        return studentRepository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("user.not.found", null, locale)));
    }

    private void ensureStudentExists(Long id, Locale locale) {
        if (!studentRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    messageSource.getMessage("student.not.found", null, locale));
        }
    }

    private void ensureCourseExists(Long id, Locale locale) {
        if (!courseRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    messageSource.getMessage("course.not.found", null, locale));
        }
    }

    private StudentCourse findEnrollment(Long studentId, Long courseId, Locale locale) {
        return studentCourseRepository.findById(new StudentCourseId(studentId, courseId))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        messageSource.getMessage("enrollment.not.found", null, locale)
                ));
    }

    private User getCurrentUserOr404(Locale locale) {
        String jwt = jwtUtils.getJwtFromCurrentRequest();
        String username = jwtUtils.extractUsername(jwt);
        return userRepository.findByEmail(username).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("user.not.found", null, locale)));
    }

    private Status parseStatus(String raw, String errorKey, Locale locale) {
        try {
            return Status.valueOf(requireNonBlank(raw, errorKey, locale).trim().toUpperCase(locale));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    messageSource.getMessage(errorKey, null, locale));
        }
    }

    private String requireNonBlank(String value, String errorKey, Locale locale) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    messageSource.getMessage(errorKey, null, locale));
        }
        return value;
    }

    // =========================
    // Helpers — mapping / DTO
    // =========================

    private StudentProfile toStudentProfile(Student s) {
        return StudentProfile.builder()
                .id(s.getId())
                .firstName(s.getFirstName())
                .lastName(s.getLastName())
                .email(s.getEmail())
                .phone(s.getPhone())
                .photo(s.getPhoto() != null ? s.getPhoto().getUrl() : null)
                .location(s.getLocation())
                .resume(s.getSummary())
                .education(s.getEducations() != null ? s.getEducations() : Collections.emptyList())
                .build();
    }

    private void applyStudentFields(Student student, StudentData data) {
        student.setFirstName(data.getFirstName());
        student.setLastName(data.getLastName());
        student.setEmail(data.getEmail());
        student.setLocation(data.getLocation());
        student.setPhone(data.getPhone());
        student.setSummary(data.getResume());
        student.setEducations(data.getEducation() != null ? data.getEducation() : Collections.emptyList());
    }
    private EnrollmentDto toEnrollmentDto(StudentCourse sc, Set<Long> courseLessonIds, long totalLessons) {
        Student s = sc.getStudent();
        Course c = sc.getCourse();

        long completed = 0;
        if (totalLessons > 0 && sc.getCompletedLessonIds() != null && !sc.getCompletedLessonIds().isEmpty()) {
            for (Long lid : sc.getCompletedLessonIds()) {
                if (courseLessonIds.contains(lid)) completed++;
            }
        }
        int progress = (totalLessons == 0) ? 0 : (int) Math.round((completed * 100.0) / totalLessons);

        return EnrollmentDto.builder()
                .studentId(s.getId())
                .firstName(s.getFirstName())
                .lastName(s.getLastName())
                .email(s.getEmail())
                .location(s.getLocation())
                .photo(s.getPhoto() != null ? s.getPhoto().getUrl() : null)

                .courseId(c.getId())
                .courseTitle(c.getTitle())

                .courseProgress(progress)
                .joinedAt(sc.getJoinedAt())

                .amountPaid(sc.getAmountPaid())
                .enrollmentStatus(sc.getEnrollmentStatus() != null ? sc.getEnrollmentStatus().name() : null)
                .build();
    }

    private StudentInfo toStudentInfo(Student s) {
        // overall % across all the student's courses (already provided helper)
        int progressPct = computeLessonProgressPercent(s);

        // last joinedAt across enrollments (null if none)
        LocalDateTime lastJoinedAt = null;
        int totalCourses = 0;

        if (s.getEnrollments() != null && !s.getEnrollments().isEmpty()) {
            totalCourses = (int) s.getEnrollments().stream()
                    .map(StudentCourse::getCourse)
                    .filter(Objects::nonNull)
                    .map(Course::getId)
                    .distinct()
                    .count();

            lastJoinedAt = s.getEnrollments().stream()
                    .map(StudentCourse::getJoinedAt)
                    .filter(Objects::nonNull)
                    .max(LocalDateTime::compareTo)
                    .orElse(null);
        }

        return StudentInfo.builder()
                .id(s.getId())
                .firstName(s.getFirstName())
                .lastName(s.getLastName())
                .location(s.getLocation())
                .photo(s.getPhoto() != null ? s.getPhoto().getUrl() : null)
                .courseProgress(progressPct)              // overall progress across all courses
                .joinedAt(lastJoinedAt)                   // most recent join date among enrollments
                .totalCourses(totalCourses)
                .createdAt(s.getCreatedAt())              // assuming these are Timestamp getters
                .updatedAt(s.getUpdatedAt())
                .build();
    }


    // =========================
    // Helpers — media / file
    // =========================

    private void updatePhotoIfProvided(Student student, MultipartFile file, Locale locale) {
        if (file == null || file.isEmpty()) return;

        try {
            Media media = student.getPhoto();
            // delete old file first
            if (media != null && media.getUrl() != null) {
                fileStorageService.delete(media.getUrl(), locale);
            }
            if (media == null) media = new Media();

            String url = fileStorageService.store(file, student.getId(), "profile/user", locale);
            media.setType(file.getContentType());
            media.setTitle(student.getFirstName() + " " + student.getLastName() + "-" + student.getId());
            media.setUrl(url);
            media.setCourse(null);
            media.setLesson(null);

            student.setPhoto(media);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    messageSource.getMessage("storage.error", null, locale));
        }
    }

    private void deletePhotoFileQuietly(Student student, Locale locale) {
        Media photo = student.getPhoto();
        if (photo != null && photo.getUrl() != null) {
            try {
                fileStorageService.delete(photo.getUrl(), locale);
            } catch (Exception ignored) {}
        }
    }

    // =========================
    // Helpers — enrollments cleanup
    // =========================

    /** Try repository-level delete; return true if it ran without exception. */
    private boolean deleteEnrollmentsByStudentId(Long studentId) {
        try {
            // Requires: @Modifying @Query in StudentCourseRepository
            studentCourseRepository.deleteByStudentId(studentId);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Fallback: safely unlink both sides in memory. */
    private void unlinkEnrollmentsInMemory(Student student) {
        if (student.getEnrollments() == null || student.getEnrollments().isEmpty()) return;

        List<StudentCourse> copy = new ArrayList<>(student.getEnrollments());
        for (StudentCourse sc : copy) {
            Course c = sc.getCourse();
            if (c != null && c.getEnrollments() != null) {
                c.getEnrollments().remove(sc);
            }
            student.getEnrollments().remove(sc);
        }
    }

    // =========================
    // Helpers — progress
    // =========================

    /**
     * Overall % completed across all the student's courses.
     * Relies on two helpers in LessonRepository:
     *  - long countByCourseIds(List<Long> courseIds)
     *  - List<Object[]> findLessonIdsGroupedByCourse(List<Long> courseIds) // rows: [courseId, lessonId]
     */
    private int computeLessonProgressPercent(Student s) {
        if (s.getEnrollments() == null || s.getEnrollments().isEmpty()) return 0;

        List<Long> courseIds = s.getEnrollments().stream()
                .map(en -> en.getCourse() != null ? en.getCourse().getId() : null)
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        if (courseIds.isEmpty()) return 0;

        long totalLessons = lessonRepository.countByCourseIds(courseIds);
        if (totalLessons == 0) return 0;

        Map<Long, Set<Long>> courseLessonIds = buildCourseLessonIdsMap(courseIds);
        long completed = countCompletedLessonsWithinCourses(s, courseLessonIds);

        double pct = (completed * 100.0) / totalLessons;
        return (int) Math.round(pct);
    }

    private Map<Long, Set<Long>> buildCourseLessonIdsMap(List<Long> courseIds) {
        List<Object[]> rows = lessonRepository.findLessonIdsGroupedByCourse(courseIds);
        Map<Long, Set<Long>> map = new HashMap<>();
        for (Object[] r : rows) {
            Long cId = (Long) r[0];
            Long lId = (Long) r[1];
            map.computeIfAbsent(cId, k -> new HashSet<>()).add(lId);
        }
        return map;
    }

    private long countCompletedLessonsWithinCourses(Student s, Map<Long, Set<Long>> courseLessonIds) {
        long completed = 0;
        for (StudentCourse en : s.getEnrollments()) {
            if (en == null || en.getCourse() == null) continue;
            Long cId = en.getCourse().getId();
            Set<Long> validLessonIds = courseLessonIds.getOrDefault(cId, Collections.emptySet());

            Set<Long> done = en.getCompletedLessonIds();
            if (done == null || done.isEmpty()) continue;

            for (Long lid : done) {
                if (validLessonIds.contains(lid)) completed++;
            }
        }
        return completed;
    }

    // =========================
    // Helpers — Success builders
    // =========================

    private <T> Success<T> success(T data, int code, String msg, Long entityId) {
        return Success.<T>builder()
                .code(code)
                .message(msg)
                .entityId(entityId)
                .data(data)
                .build();
    }

    private Success<Void> successVoid(int code, String msg, Long entityId) {
        return Success.<Void>builder()
                .code(code)
                .message(msg)
                .entityId(entityId)
                .build();
    }
}
