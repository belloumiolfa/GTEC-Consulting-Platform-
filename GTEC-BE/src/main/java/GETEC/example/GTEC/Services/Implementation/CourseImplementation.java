package GETEC.example.GTEC.Services.Implementation;

import GETEC.example.GTEC.Configuration.Utils.JwtUtil;
import GETEC.example.GTEC.DTOs.Auth.UserData;
import GETEC.example.GTEC.DTOs.Course.CourseDetails;
import GETEC.example.GTEC.DTOs.Course.Requests.*;
import GETEC.example.GTEC.DTOs.Course.Responcecs.*;
import GETEC.example.GTEC.DTOs.Instructor.Responses.InstructorResponse;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.Entities.*;
import GETEC.example.GTEC.Entities.CompositKeys.StudentCourseId;
import GETEC.example.GTEC.Enums.Category;
import GETEC.example.GTEC.Enums.Level;
import GETEC.example.GTEC.Enums.Role;
import GETEC.example.GTEC.Enums.Status;
import GETEC.example.GTEC.Repositories.*;
import GETEC.example.GTEC.Services.CourseServices;
import GETEC.example.GTEC.Services.FileStorageService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.context.MessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CourseImplementation implements CourseServices {

    private final JwtUtil jwtUtils;
    private final MessageSource messageSource;

    private final UserRepository userRepository;
    private final InstructorRepository instructorRepository;
    private final CourseRepository courseRepository;
    private final FileStorageService fileStorageService;
    private final MediaRepository mediaRepository;
    private final ChapterRepository chapterRepository;
    private final LessonRepository lessonRepository;
    private final QuestionRepository questionRepository;
    private final StudentRepository studentRepository;
    private final StudentCourseRepository studentCourseRepository;
    private final DemandRepository demandRepository;
    /* =====================================================================
       Helpers: auth, fetch, mapping
       ===================================================================== */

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

    /** Fetch a course or throw 404 with i18n message. */
    private Course getCourseOr404(Long courseId, Locale locale) {
        return courseRepository.findById(courseId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("course.not.found", null, locale)));
    }

    /** Fetch a chapter or throw 404 with i18n message. */
    private Chapter getChapterOr404(Long chapterId, Locale locale) {
        return chapterRepository.findById(chapterId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("chapter.not.found", null, locale)));
    }

    /** Fetch a lesson or throw 404 with i18n message. */
    private Lesson getLessonOr404(Long lessonId, Locale locale) {
        return lessonRepository.findById(lessonId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("lesson.not.found", null, locale)));
    }

    /** Fetch an instructor or throw 404 with i18n message. */
    private Instructor getInstructorOr404(Long instructorId, Locale locale) {
        return instructorRepository.findById(instructorId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("instruct.not.found", null, locale)));
    }

    /** Fetch a student or throw 404 with i18n message. */
    private Student getStudentOr404(Long studentId, Locale locale) {
        return studentRepository.findById(studentId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("student.not.found", null, locale)));
    }

    /** True if type is a file-based type we store (image/video). */
    private static boolean isFileType(String type) {
        return "image".equalsIgnoreCase(type) || "video".equalsIgnoreCase(type);
    }

    /** Convert Media → DTO. Null-safe by contract of caller. */
    private static MediaResponse toMediaResponse(Media media) {
        return MediaResponse.builder()
                .id(media.getId())
                .type(media.getType())
                .url(media.getUrl())
                .title(media.getTitle())
                .createdAt(media.getCreatedAt())
                .updatedAt(media.getUpdatedAt())
                .build();
    }

    /** Map Course → CourseResponse (students via enrollments). */
    private CourseResponse toCourseResponse(Course c, Locale locale, boolean localizedLabels) {
        // category / level labels (localized for list endpoints, raw for admin read)
        String category = c.getCategory() == null ? null :
                (localizedLabels ? c.getCategory().getLabel(messageSource, locale) : c.getCategory().name());

        String level = c.getLevel() == null ? null :
                (localizedLabels ? c.getLevel().getLabel(messageSource, locale) : c.getLevel().name());

        System.out.print("level ====== "+level);
        List<Long> studentIds = Optional.ofNullable(c.getEnrollments()).orElse(List.of()).stream()
                .map(StudentCourse::getStudent).filter(Objects::nonNull)
                .map(Student::getId).filter(Objects::nonNull).distinct().toList();

        return CourseResponse.builder()
                .title(c.getTitle())
                .shortDescription(c.getShortDescription())
                .category(category)
                .level(level)
                .languages(c.getLanguages())
                .featured(c.isFeatured())
                .future(c.isFuture())
                .places(c.getPlaces())
                .price(c.getPrice())
                .discount(c.getDiscount())
                .description(c.getDescription())
                .startDate( c.getStartDate())
                .courseType(c.getCourseType())

                .instructor(Optional.ofNullable(c.getInstructor()).map(i ->
                        InstructorResponse.builder()
                                .id(i.getId())
                                .firstName(i.getFirstName())
                                .lastName(i.getLastName())
                                .photo(i.getPhoto() != null ? i.getPhoto().getUrl() : null)
                                .build()
                ).orElse(null))
                .students(studentIds)
                .build();
    }

    /** Map Course → CourseDetails with nested media/chapters/questions. */
    @Override
    public  CourseDetails toCourseDetails(Course course, Locale locale, boolean localizedLabels) {
        CourseResponse courseData = toCourseResponse(course, locale, localizedLabels);

        List<MediaResponse> mediaList = Optional.ofNullable(course.getMediaList()).orElse(List.of())
                .stream().map(CourseImplementation::toMediaResponse).toList();

        List<ChapterResponse> chapters = Optional.ofNullable(course.getChapters()).orElse(List.of())
                .stream().map(ch ->
                        ChapterResponse.builder()
                                .id(ch.getId())
                                .name(ch.getName())
                                .description(ch.getDescription())
                                .lessons(Optional.ofNullable(ch.getLessons()).orElse(List.of())
                                        .stream().map(lesson ->
                                                LessonResponse.builder()
                                                        .id(lesson.getId())
                                                        .title(lesson.getTitle())
                                                        .content(lesson.getContent())
                                                        .duration(lesson.getDuration())
                                                        .media(lesson.getMedia() == null ? null :
                                                                MediaResponse.builder()
                                                                        .id(lesson.getMedia().getId())
                                                                        .type(lesson.getMedia().getType())
                                                                        .url(lesson.getMedia().getUrl())
                                                                        .build())
                                                        .build())
                                        .toList())
                                .build())
                .toList();

        List<QuestionResponse> questions = Optional.ofNullable(course.getQuestions()).orElse(List.of())
                .stream().map(q ->
                        QuestionResponse.builder()
                                .id(q.getId())
                                .content(q.getContent())
                                .answer(q.getAnswer())
                                .build())
                .toList();

        CourseInfoResponse courseInfos = CourseInfoResponse.builder()
                .keywords(course.getKeywords())
                .msgToReview(course.getMsgToReview())
                .build();

        return CourseDetails.builder()
                .id(course.getId())
                .courseData(courseData)
                .mediaList(mediaList)
                .chapters(chapters)
                .questions(questions)
                .courseInfos(courseInfos)
                .createdAt(String.valueOf(course.getCreatedAt()))
                .updatedAt(String.valueOf(course.getUpdatedAt()))
                .build();
    }

    /* =====================================================================
       1) Create Course
       ===================================================================== */
    @Override
    @Transactional
    public Success create(CourseData createCourse, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Course course = Course.builder()
                .title(createCourse.getTitle())
                .shortDescription(createCourse.getShortDescription())
                .category(Category.valueOf(createCourse.getCategory()))
                .level(Level.valueOf(createCourse.getLevel()))
                .languages(createCourse.getLanguages())
                .isFeatured(createCourse.isFeatured())
                .isFuture(createCourse.isFuture())
                .price(createCourse.getPrice())
                .places(createCourse.getPlaces())
                .discount(createCourse.getDiscount())
                .description(createCourse.getDescription())
                .startDate( createCourse.getStartDate())
                .courseType(createCourse.getCourseType())
                .build();

        courseRepository.save(course);

        return Success.<CourseResponse>builder()
                .code(200)
                .entityId(course.getId())
                .message(messageSource.getMessage("create.course.success", null, locale))
                .data(toCourseResponse(course, locale, false))
                .build();
    }

    /* =====================================================================
       2) Update Course
       ===================================================================== */
    @Override
    @Transactional
    public Success updateCourse(Long courseId, CourseData courseData, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Course course = getCourseOr404(courseId, locale);
        course.setTitle(courseData.getTitle());
        course.setShortDescription(courseData.getShortDescription());
        course.setCategory(Category.valueOf(courseData.getCategory()));
        course.setLevel(Level.valueOf(courseData.getLevel()));
        course.setLanguages(courseData.getLanguages());
        course.setFeatured(courseData.isFeatured());
        course.setFuture(courseData.isFuture());
        course.setPrice(courseData.getPrice());
        course.setPlaces(courseData.getPlaces());
        course.setDiscount(courseData.getDiscount());
        course.setDescription(courseData.getDescription());
        course.setCourseType(courseData.getCourseType());
        courseRepository.save(course);

        return Success.<CourseResponse>builder()
                .code(200)
                .entityId(course.getId())
                .message(messageSource.getMessage("course.update.success", null, locale))
                .data(toCourseResponse(course, locale, false))
                .build();
    }

    /* =====================================================================
       3) Delete Course
       ===================================================================== */
    @Override
    @Transactional
    public Success deleteCourse(Long courseId, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Course course = getCourseOr404(courseId, locale);

        // Remove enrollments (do NOT delete students)
        studentCourseRepository.deleteByCourseId(courseId);

        courseRepository.delete(course);

        return Success.builder()
                .code(200)
                .message(messageSource.getMessage("course.delete.success", null, locale))
                .entityId(courseId)
                .build();
    }

    /* =====================================================================
       4) Add Media
       ===================================================================== */
    @Override
    @Transactional
    public Success addMedia(Long courseId, List<MediaData> mediaDataList, List<MultipartFile> files, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Course course = getCourseOr404(courseId, locale);

        if (mediaDataList == null || mediaDataList.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    messageSource.getMessage("media.data.required", null, locale));
        }
        if (files == null) files = Collections.emptyList();

        List<MediaResponse> saved = new ArrayList<>();

        for (MediaData m : mediaDataList) {
            String type = m.getType();
            String url;

            if ("link".equalsIgnoreCase(type)) {
                if (m.getLink() == null || m.getLink().isBlank()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            messageSource.getMessage("media.link.required", null, locale));
                }
                url = m.getLink();
            } else if (isFileType(type)) {
                MultipartFile f = files.stream()
                        .filter(file -> Objects.equals(file.getOriginalFilename(), m.getFileKey()))
                        .findFirst()
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                messageSource.getMessage("media.file.required", null, locale)));

                if (f.isEmpty()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            messageSource.getMessage("media.file.required", null, locale));
                }

                // Only one media per type? Replace existing of same type.
                mediaRepository.findByCourseIdAndType(courseId, type).ifPresent(existing -> {
                    fileStorageService.delete(existing.getUrl(), locale);
                    mediaRepository.delete(existing);
                });

                url = fileStorageService.store(f, courseId, "courses/course", locale);
            } else {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        messageSource.getMessage("media.type.invalid", null, locale));
            }

            Media media = Media.builder()
                    .title(m.getTitle())
                    .type(type.toLowerCase())
                    .url(url)
                    .course(course)
                    .build();

            mediaRepository.save(media);
            saved.add(toMediaResponse(media));
        }

        return Success.<List<MediaResponse>>builder()
                .code(200)
                .entityId(course.getId())
                .message(messageSource.getMessage("media.add.success", null, locale))
                .data(saved)
                .build();
    }

    /* =====================================================================
       5) Update Media
       ===================================================================== */
    @Override
    @Transactional
    public Success updateMedia(Long courseId, List<MediaData> mediaDataList, List<MultipartFile> files, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Course course = getCourseOr404(courseId, locale);

        if (mediaDataList == null || mediaDataList.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    messageSource.getMessage("media.data.required", null, locale));
        }
        if (files == null) files = Collections.emptyList();

        List<Media> existing = mediaRepository.findByCourseId(courseId);
        List<MediaResponse> updated = new ArrayList<>();

        for (MediaData incoming : mediaDataList) {
            String type = incoming.getType().toLowerCase();
            Media current = existing.stream()
                    .filter(m -> m.getType().equalsIgnoreCase(type))
                    .findFirst()
                    .orElse(null);

            String url;

            if ("link".equalsIgnoreCase(type)) {
                if (incoming.getLink() == null || incoming.getLink().isBlank()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            messageSource.getMessage("media.link.required", null, locale));
                }
                if (current != null && isFileType(current.getType())) {
                    fileStorageService.delete(current.getUrl(), locale);
                }
                url = incoming.getLink();
            } else if (isFileType(type)) {
                MultipartFile f = files.stream()
                        .filter(file -> Objects.equals(file.getOriginalFilename(), incoming.getFileKey()))
                        .findFirst().orElse(null);

                if (f != null && !f.isEmpty()) {
                    if (current != null && current.getUrl() != null) {
                        fileStorageService.delete(current.getUrl(), locale);
                    }
                    url = fileStorageService.store(f, courseId, "courses/course", locale);
                } else if (current != null) {
                    url = current.getUrl(); // keep old file
                } else {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            messageSource.getMessage("media.file.required", null, locale));
                }
            } else {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        messageSource.getMessage("media.type.invalid", null, locale));
            }

            if (current != null) {
                current.setTitle(incoming.getTitle());
                current.setType(type);
                current.setUrl(url);
                mediaRepository.save(current);
                updated.add(toMediaResponse(current));
            } else {
                Media fresh = Media.builder()
                        .title(incoming.getTitle())
                        .type(type)
                        .url(url)
                        .course(course)
                        .build();
                mediaRepository.save(fresh);
                updated.add(toMediaResponse(fresh));
            }
        }

        return Success.<List<MediaResponse>>builder()
                .code(200)
                .entityId(course.getId())
                .message(messageSource.getMessage("media.update.success", null, locale))
                .data(updated)
                .build();
    }

    /* =====================================================================
       6) Delete Media
       ===================================================================== */
    @Override
    @Transactional
    public Success deleteMedia(Long mediaId, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Media media = mediaRepository.findById(mediaId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("media.not.found", null, locale)));

        if (isFileType(media.getType())) {
            try { fileStorageService.delete(media.getUrl(), locale); } catch (Exception ignored) {}
        }
        mediaRepository.delete(media);

        return Success.builder()
                .code(200)
                .entityId(mediaId)
                .message(messageSource.getMessage("media.delete.success", null, locale))
                .build();
    }

    /* =====================================================================
       7) Create Chapter
       ===================================================================== */
    @Override
    @Transactional
    public Success createChapter(Long courseId, ChapterData chapterData, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Course course = getCourseOr404(courseId, locale);

        int nextOrder = Optional.ofNullable(course.getChapters()).orElse(List.of()).size() + 1;

        Chapter chapter = Chapter.builder()
                .name(chapterData.getName())
                .description(chapterData.getDescription())
                .orderNumber(nextOrder)
                .course(course)
                .build();

        chapterRepository.save(chapter);

        return Success.<ChapterResponse>builder()
                .code(201)
                .entityId(course.getId())
                .message(messageSource.getMessage("chapter.create.success", null, locale))
                .data(ChapterResponse.builder()
                        .id(chapter.getId())
                        .name(chapter.getName())
                        .description(chapter.getDescription())
                        .orderNumber(chapter.getOrderNumber())
                        .createdAt(chapter.getCreatedAt())
                        .updatedAt(chapter.getUpdatedAt())
                        .build())
                .build();
    }

    /* =====================================================================
       8) Update Chapter
       ===================================================================== */
    @Override
    @Transactional
    public Success updateChapter(Long chapterId, ChapterData chapterData, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Chapter chapter = getChapterOr404(chapterId, locale);
        chapter.setName(chapterData.getName());
        chapter.setDescription(chapterData.getDescription());
        if (chapterData.getOrderNumber() != null) {
            chapter.setOrderNumber(chapterData.getOrderNumber());
        }
        chapterRepository.save(chapter);

        return Success.<ChapterResponse>builder()
                .code(201)
                .entityId(chapter.getCourse().getId())
                .message(messageSource.getMessage("chapter.create.success", null, locale))
                .data(ChapterResponse.builder()
                        .id(chapter.getId())
                        .name(chapter.getName())
                        .description(chapter.getDescription())
                        .orderNumber(chapter.getOrderNumber())
                        .createdAt(chapter.getCreatedAt())
                        .updatedAt(chapter.getUpdatedAt())
                        .build())
                .build();
    }

    /* =====================================================================
       9) Delete Chapter
       ===================================================================== */
    @Override
    @Transactional
    public Success deleteChapter(Long chapterId, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Chapter chapter = getChapterOr404(chapterId, locale);
        chapterRepository.delete(chapter);

        return Success.builder()
                .code(200)
                .entityId(chapterId)
                .message(messageSource.getMessage("chapter.delete.success", null, locale))
                .build();
    }

    /* =====================================================================
       10) Create Lesson
       ===================================================================== */
    @Override
    @Transactional
    public Success createLesson(Long chapterId, LessonData lessonData, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Chapter chapter = getChapterOr404(chapterId, locale);
        int nextOrder = lessonRepository.findMaxOrderNumberByChapterId(chapterId).orElse(0) + 1;

        String mediaType = lessonData.getMediaType();
        String url;

        if ("link".equalsIgnoreCase(mediaType)) {
            if (lessonData.getMediaUrl() == null || lessonData.getMediaUrl().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        messageSource.getMessage("media.link.required", null, locale));
            }
            url = lessonData.getMediaUrl();
        } else if (isFileType(mediaType)) {
            MultipartFile mf = lessonData.getMediaFile();
            if (mf == null || mf.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        messageSource.getMessage("media.file.required", null, locale));
            }
            url = fileStorageService.store(
                    mf, chapter.getCourse().getId(),
                    "courses/course" + chapter.getCourse().getId() + "/lessons",
                    locale
            );
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    messageSource.getMessage("media.type.invalid", null, locale));
        }

        Media media = Media.builder().type(mediaType.toLowerCase()).url(url).build();

        Lesson lesson = Lesson.builder()
                .title(lessonData.getTitle())
                .content(lessonData.getContent())
                .duration(lessonData.getDuration())
                .access(lessonData.isAccess())
                .orderNumber(nextOrder)
                .chapter(chapter)
                .media(media)
                .build();

        media.setLesson(lesson);
        lessonRepository.save(lesson);

        return Success.<LessonResponse>builder()
                .code(201)
                .entityId(chapter.getId())
                .message(messageSource.getMessage("lesson.create.success", null, locale))
                .data(LessonResponse.builder()
                        .id(lesson.getId())
                        .title(lesson.getTitle())
                        .content(lesson.getContent())
                        .duration(lesson.getDuration())
                        .orderNumber(lesson.getOrderNumber())
                        .access(lesson.isAccess())
                        .media(MediaResponse.builder()
                                .id(media.getId())
                                .type(media.getType())
                                .url(media.getUrl())
                                .build())
                        .createdAt(lesson.getCreatedAt())
                        .updatedAt(lesson.getUpdatedAt())
                        .build())
                .build();
    }

    /* =====================================================================
       11) Update Lesson
       ===================================================================== */
    @Override
    @Transactional
    public Success updateLesson(Long lessonId, LessonData lessonData, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Lesson lesson = getLessonOr404(lessonId, locale);
        lesson.setTitle(lessonData.getTitle());
        lesson.setContent(lessonData.getContent());
        lesson.setDuration(lessonData.getDuration());
        lesson.setAccess(lessonData.isAccess());

        String mediaType = lessonData.getMediaType();
        Media media = lesson.getMedia();
        if (media == null) media = new Media(); // create container if missing

        if ("link".equalsIgnoreCase(mediaType)) {
            if (lessonData.getMediaUrl() == null || lessonData.getMediaUrl().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        messageSource.getMessage("media.link.required", null, locale));
            }
            // If file existed previously, delete it
            if (isFileType(media.getType())) {
                try { fileStorageService.delete(media.getUrl(), locale); } catch (Exception ignored) {}
            }
            media.setUrl(lessonData.getMediaUrl());

        } else if (isFileType(mediaType)) {
            MultipartFile file = lessonData.getMediaFile();
            if (file != null && !file.isEmpty()) {
                // Delete old file if any
                if (isFileType(media.getType()) && media.getUrl() != null) {
                    try { fileStorageService.delete(media.getUrl(), locale); } catch (Exception ignored) {}
                }
                String stored = fileStorageService.store(
                        file,
                        lesson.getChapter().getCourse().getId(),
                        "courses/course" + lesson.getChapter().getCourse().getId() + "/lessons",
                        locale
                );
                media.setUrl(stored);
            } // else keep old file / URL
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    messageSource.getMessage("media.type.invalid", null, locale));
        }

        media.setType(mediaType.toLowerCase());
        media.setLesson(lesson);
        lesson.setMedia(media);
        lessonRepository.save(lesson);

        return Success.<LessonResponse>builder()
                .code(201)
                .entityId(lesson.getChapter().getId())
                .message(messageSource.getMessage("lesson.update.success", null, locale))
                .data(LessonResponse.builder()
                        .id(lesson.getId())
                        .title(lesson.getTitle())
                        .content(lesson.getContent())
                        .duration(lesson.getDuration())
                        .orderNumber(lesson.getOrderNumber())
                        .access(lesson.isAccess())
                        .media(MediaResponse.builder()
                                .id(lesson.getMedia().getId())
                                .type(lesson.getMedia().getType())
                                .url(lesson.getMedia().getUrl())
                                .build())
                        .createdAt(lesson.getCreatedAt())
                        .updatedAt(lesson.getUpdatedAt())
                        .build())
                .build();
    }

    /* =====================================================================
       12) Delete Lesson
       ===================================================================== */
    @Override
    @Transactional
    public Success deleteLesson(Long lessonId, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Lesson lesson = getLessonOr404(lessonId, locale);

        Media media = lesson.getMedia();
        if (media != null && isFileType(media.getType())) {
            try { fileStorageService.delete(media.getUrl(), locale); } catch (Exception ignored) {}
        }
        lessonRepository.delete(lesson);

        return Success.builder()
                .code(200)
                .entityId(lessonId)
                .message(messageSource.getMessage("lesson.delete.success", null, locale))
                .build();
    }

    /* =====================================================================
       13) Save additional info
       ===================================================================== */
    @Override
    @Transactional
    public Success saveAdditionalInfo(Long courseId, CourseInfo courseInfo, Locale locale) {
        Course course = getCourseOr404(courseId, locale);
        course.setKeywords(courseInfo.getKeywords());
        course.setMsgToReview(courseInfo.getMsgToReview());
        courseRepository.save(course);

        return Success.<CourseInfoResponse>builder()
                .code(200)
                .entityId(course.getId())
                .message(messageSource.getMessage("course.additional.save.success", null, locale))
                .data(CourseInfoResponse.builder()
                        .keywords(course.getKeywords())
                        .msgToReview(course.getMsgToReview())
                        .build())
                .build();
    }

    /* =====================================================================
       14) Create Question
       ===================================================================== */
    @Override
    @Transactional
    public Success createQuestion(Long courseId, QuestionData questionData, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Course course = getCourseOr404(courseId, locale);

        Question question = Question.builder()
                .content(questionData.getContent())
                .answer(questionData.getAnswer())
                .course(course)
                .build();

        questionRepository.save(question);

        return Success.<QuestionResponse>builder()
                .code(201)
                .entityId(course.getId())
                .message(messageSource.getMessage("question.create.success", null, locale))
                .data(QuestionResponse.builder()
                        .id(question.getId())
                        .content(question.getContent())
                        .answer(question.getAnswer())
                        .createdAt(question.getCreatedAt())
                        .updatedAt(question.getUpdatedAt())
                        .build())
                .build();
    }

    /* =====================================================================
       15) Update Question
       ===================================================================== */
    @Override
    @Transactional
    public Success updateQuestion(Long questionId, QuestionData questionData, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Question question = questionRepository.findById(questionId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("question.not.found", null, locale)));

        question.setContent(questionData.getContent());
        question.setAnswer(questionData.getAnswer());
        questionRepository.save(question);

        return Success.<QuestionResponse>builder()
                .code(201)
                .entityId(question.getCourse().getId())
                .message(messageSource.getMessage("question.create.success", null, locale))
                .data(QuestionResponse.builder()
                        .id(question.getId())
                        .content(question.getContent())
                        .answer(question.getAnswer())
                        .createdAt(question.getCreatedAt())
                        .updatedAt(question.getUpdatedAt())
                        .build())
                .build();
    }

    /* =====================================================================
       16) Delete Question
       ===================================================================== */
    @Override
    @Transactional
    public Success deleteQuestion(Long questionId, Locale locale) {
        Question question = questionRepository.findById(questionId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        messageSource.getMessage("question.not.found", null, locale)));
        questionRepository.delete(question);

        return Success.builder()
                .code(200)
                .entityId(questionId)
                .message(messageSource.getMessage("question.delete.success", null, locale))
                .build();
    }

    /* =====================================================================
       17) Get single course (students via enrollments)
       ===================================================================== */
    @Override
    public Success<CourseDetails> getCourse(Long courseId, Locale locale) {
      /*  User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale); // keep as your original logic
*/
        Course course = getCourseOr404(courseId, locale);
        CourseDetails details = toCourseDetails(course, locale, false);

        return Success.<CourseDetails>builder()
                .code(200)
                .entityId(courseId)
                .message(messageSource.getMessage("course.details.success", null, locale))
                .data(details)
                .build();
    }

    /* =====================================================================
       18) Get all courses (students via enrollments)
       ===================================================================== */
    @Override
    public Success<List<CourseDetails>> getAllCourses(Locale locale) {
        // If you require admin for this endpoint, call getCurrentUserOr404 + assertAdmin here.
        List<Course> courses = courseRepository.findAll();

        List<CourseDetails> data = courses.stream()
                .map(c -> toCourseDetails(c, locale, true)) // localized labels for listing
                .toList();

        return Success.<List<CourseDetails>>builder()
                .code(200)
                .message(messageSource.getMessage("get.all.courses.success", null, locale))
                .data(data)
                .build();
    }

    /* =====================================================================
       19) Toggle featured
       ===================================================================== */
    @Override
    @Transactional
    public Success showCase(Long courseId, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Course course = getCourseOr404(courseId, locale);
        course.setFeatured(!course.isFeatured());
        courseRepository.save(course);

        return Success.<CourseResponse>builder()
                .code(200)
                .entityId(course.getId())
                .message(messageSource.getMessage("course.update.success", null, locale))
                .data(toCourseResponse(course, locale, false))
                .build();
    }

    /* =====================================================================
       20) Assign instructor
       ===================================================================== */
    @Override
    @Transactional
    public Success assignInstructorToCourse(Long instructorId, Long courseId, Locale locale) {
        User user = getCurrentUserOr404(locale);
        assertAdmin(user, locale);

        Instructor instructor = getInstructorOr404(instructorId, locale);
        Course course = getCourseOr404(courseId, locale);

        course.setInstructor(instructor);
        courseRepository.save(course);

        CourseDetails details = CourseDetails.builder()
                .id(course.getId())
                .courseData(toCourseResponse(course, locale, false))
                .createdAt(String.valueOf(course.getCreatedAt()))
                .updatedAt(String.valueOf(course.getUpdatedAt()))
                .build();

        return Success.builder()
                .code(200)
                .message(messageSource.getMessage("Course.assigned.success", null, locale))
                .entityId(course.getId())
                .data(details)
                .build();
    }

    /* =====================================================================
       21) Enroll student in course (via StudentCourse)
       ===================================================================== */
    @Override
    @Transactional
    public Success enrollStudentInCourse(Long userId, Long courseId, Locale locale) {
        // requester must exist, but not necessarily ADMIN
        // getCurrentUserOr404(locale);

        Student student = getStudentOr404(userId, locale);
        Course course = getCourseOr404(courseId, locale);

        StudentCourseId scId = new StudentCourseId(userId, courseId);
        if (!studentCourseRepository.existsById(scId)) {
            StudentCourse sc = StudentCourse.builder()
                    .id(scId)
                    .student(student)
                    .course(course)
                    .joinedAt(LocalDateTime.now())
                    .enrollmentStatus(Status.PENDING)
                    .build();
            studentCourseRepository.save(sc);
        }

        return Success.builder()
                .code(200)
                .message(messageSource.getMessage("course.enroll.success", null, locale))
                .entityId(course.getId())
                .data(UserData.builder()
                        .id(student.getId())
                        .firstName(student.getFirstName())
                        .lastName(student.getLastName())
                        .email(student.getEmail())
                        .createdAt(course.getCreatedAt())
                        .updatedAt(course.getUpdatedAt())
                        .build())
                .build();
    }

    /* =====================================================================
       22) save demand
       ===================================================================== */
    @Override
    public Success saveDemands(AskForCourse askForCourse, Locale locale) {
        // Mapping DTO → Entity
        Demand demand = Demand.builder()
                .name(askForCourse.getName())
                .email(askForCourse.getEmail())
                .phone(askForCourse.getPhone())
                .description(askForCourse.getDescription())
                .build();

        Demand saved = demandRepository.save(demand);

        // Message i18n
        return Success.builder()
                .code(200)
                .message(messageSource.getMessage("course.demand.success", null, locale))
                .entityId(saved.getId())
                .build();
    }

    /* =====================================================================
       22) get demand
       ===================================================================== */

    @Override
    public Success getDemands(Locale locale) {
        List<Demand> demands = demandRepository.findAll();

        return Success.<List<Demand>>builder()
                .code(200)
                .message(messageSource.getMessage(
                        "course.demand.success",
                        null,
                        "Demandes récupérées avec succès.",
                        locale
                ))
                .data(demands)
                .build();

    }

}
