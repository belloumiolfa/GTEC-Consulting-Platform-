import { createReducer, on } from '@ngrx/store'
import * as CourseActions from './course.actions'
import { Success } from '@/app/core/models/auth.model'
import { ChapterResponse, Course } from '@/app/core/models/course.model'

export interface CourseState {
  courses: Course[] // You can specify a more strict type here based on your course model
  course: Course | null // Consider changing this to a specific type like Course
  success?: Success | null
  loading: boolean
  error?: any
}

export const initialState: CourseState = {
  courses: [],
  course: null,
  success: null,
  loading: false,
  error: null,
}

export const courseReducer = createReducer(
  initialState,

  // === Start loading for any action ===
  on(
    CourseActions.updateCourse,
    CourseActions.deleteCourse,
    CourseActions.addMedia,
    CourseActions.updateMedia,
    CourseActions.deleteMedia,
    CourseActions.createChapter,
    CourseActions.updateChapter,
    CourseActions.deleteChapter,
    CourseActions.createLesson,
    CourseActions.updateLesson,
    CourseActions.deleteLesson,
    CourseActions.createQuestion,
    CourseActions.updateQuestion,
    CourseActions.deleteQuestion,
    CourseActions.saveAdditionalInfo,
    CourseActions.loadCourseById,
    (state) => ({
      ...state,
      loading: true,
      success: null,
      error: null,
    })
  ),

  // =========================================================================== Course CRUD ===========================================================================

  // Action: createCourse
  // Description: Updates the course with the provided courseData after the course is created, and sets the loading state to false.
  on(CourseActions.createActionSuccess, (state, { result }) => ({
    ...state,
    course: {
      ...state.course,
      id: result.entityId,
      courseData: result.data,
    },
    success: {
      message: result.message,
      code: result.code,
      entityId: result.entityId,
    },
    loading: false,
  })),

  // Action: deleteCourse
  // Description: Clears the selectedCourse after deleting a course, indicating that there is no active course.
  on(CourseActions.deleteCourse, (state, { courseId }) => ({
    ...state,
    course: null,
    loading: false,
  })),
  on(CourseActions.deleteCourse, (state, { courseId }) => ({
    ...state,
    course: null,
    loading: false,
  })),
  on(CourseActions.deleteCourseActionSuccess, (state, { result }) => ({
    ...state,
    courses: state.courses.filter((course) => course.id !== result.entityId),
    loading: false,
  })),

  // =========================================================================== Media Actions ===========================================================================

  // Action: addMedia
  // Description: Adds a new media item to the mediaList of the selectedCourse and sets loading to false.
  on(CourseActions.mediaActionSuccess, (state, { result }) => {
    if (!state.course || !state.course.courseData) return state

    const incomingMedia = result.data ?? []
    const existingMedia = state.course.mediaList ?? []

    // Remove existing media items that are being updated (by type)
    const filteredMedia = existingMedia.filter(
      (media) =>
        !incomingMedia.some(
          (incoming) => incoming.type.toLowerCase() === media.type.toLowerCase()
        )
    )

    // Combine filtered existing media with new media
    const updatedMediaList = [...filteredMedia, ...incomingMedia]

    return {
      ...state,
      course: {
        ...state.course,
        mediaList: updatedMediaList,
      },
      success: {
        message: result.message,
        code: result.code,
        entityId: result.entityId,
      },
      loading: false,
    }
  }),

  // Action: deleteMedia
  // Description: Removes a media item from the mediaList of the selectedCourse by filtering out the deleted media.
  on(CourseActions.deleteMedia, (state, { mediaId }) => ({
    ...state,
    loading: false,
  })),
  on(CourseActions.deleteMediaSuccess, (state, { result }) => ({
    ...state,
    loading: false,
    course: {
      ...state.course,
      mediaList: (state?.course?.mediaList || []).filter(
        (media) => media.id !== result.entityId
      ),
    },
  })),

  // =========================================================================== Chapter Actions ===========================================================================

  // Action: createChapter
  // Description: Adds a new chapter to the course and updates the chapters list with the new chapterData.
  on(CourseActions.chapterActionSuccess, (state, { result }) => {
    const updatedChapters = [
      ...(state.course?.chapters ?? []).filter(
        (ch) => ch.id !== result.data.id
      ),
      result.data,
    ]

    return {
      ...state,
      loading: false,
      success: {
        message: result.message,
        code: result.code,
        entityId: result.entityId,
      },
      course: {
        ...state.course,
        courseData: state.course?.courseData,
        chapters: updatedChapters,
      },
    }
  }),

  // Action: updateChapter
  // Description: Updates an existing chapter in the course's chapters list with the new chapterData.
  on(CourseActions.updateChapterActionSuccess, (state, { result }) => {
    const updatedChapters = state?.course?.chapters?.map((chapter) =>
      chapter.id === result.data.id
        ? {
            ...chapter,
            ...result.data,
            lessons: result.data.lessons ?? chapter.lessons,
          }
        : chapter
    )

    return {
      ...state,
      course: {
        ...state.course,
        chapters: updatedChapters,
      },
      loading: false,
      success: {
        message: result.message,
        code: result.code,
        entityId: result.entityId,
      },
    }
  }),

  // Action: deleteChapter
  // Description: Removes a chapter from the selectedCourse's chapters list by filtering out the deleted chapter.
  on(CourseActions.deleteChapter, (state, { chapterId }) => ({
    ...state,

    loading: false,
  })),

  on(CourseActions.deleteChapterSuccess, (state, { result }) => {
    return {
      ...state,
      loading: false,
      course: {
        ...state.course,
        chapters: (state?.course?.chapters || []).filter(
          (chapter) => chapter.id !== result.entityId
        ),
      },
    }
  }),

  // =========================================================================== Lesson Actions ===========================================================================

  // Action: createLesson
  // Description: Adds a new lesson to a specific chapter in the selectedCourse's chapters list.
  on(CourseActions.lessonActionSuccess, (state, { result }) => {
    if (!state.course) return state

    const updatedChapters = (state.course.chapters || []).map((chapter) => {
      // Find the chapter that contains the lesson (by matching chapter ID)
      const chapterHasLesson =
        chapter.lessons?.some((lesson) => lesson.id === result.data.id) ?? false

      if (chapter.id === result.entityId || chapterHasLesson) {
        const updatedLessons = (chapter.lessons || []).map((lesson) =>
          lesson.id === result.data.id ? result.data : lesson
        )

        const isExistingLesson = chapter.lessons?.some(
          (lesson) => lesson.id === result.data.id
        )

        return {
          ...chapter,
          lessons: isExistingLesson
            ? updatedLessons
            : [...(chapter.lessons || []), result.data],
        }
      }

      return chapter
    })

    return {
      ...state,
      success: {
        message: result.message,
        code: result.code,
        entityId: result.entityId,
      },
      course: {
        ...state.course,
        chapters: updatedChapters,
      },
    }
  }),

  // Action: updateLesson
  // Description: Updates an existing lesson in a chapter of the selectedCourse's chapters list.
  on(CourseActions.updateLesson, (state, { lessonId, lessonData }) => ({
    ...state,

    loading: false,
  })),

  // Action: deleteLesson
  // Description: Removes a lesson from a chapter in the selectedCourse's chapters list.
  on(CourseActions.deleteLesson, (state, { lessonId }) => ({
    ...state,

    loading: false,
  })),
  on(CourseActions.deleteLessonnSuccess, (state, { result, chapterId }) => ({
    ...state,

    loading: false,
    course: {
      ...state.course,
      chapters: (state?.course?.chapters || []).map((chapter) => {
        if (chapter.id === chapterId) {
          return {
            ...chapter,
            lessons: (chapter.lessons || []).filter(
              (lesson) => lesson.id !== result.entityId
            ),
          }
        }
        return chapter
      }),
    },
  })),

  // =========================================================================== Question Actions ===========================================================================

  // Action: createQuestion
  // Description: Adds a new question to the questions list of the selectedCourse.
  on(CourseActions.questionActionSuccess, (state, { result }) => {
    const updatedQuestions = (state.course?.questions ?? []).some(
      (q) => q.id === result.data.id
    )
      ? (state.course?.questions ?? []).map((q) =>
          q.id === result.data.id ? result.data : q
        )
      : [...(state.course?.questions ?? []), result.data]

    return {
      ...state,
      loading: false,
      success: {
        message: result.message,
        code: result.code,
        entityId: result.entityId,
      },
      course: {
        ...state.course,
        questions: updatedQuestions,
      },
    }
  }),
  // Action: updateQuestion
  // Description: Updates an existing question in the questions list of the selectedCourse.
  on(CourseActions.updateQuestion, (state, { questionId, questionData }) => ({
    ...state,

    loading: false,
  })),

  // Action: deleteQuestion
  // Description: Removes a question from the questions list of the selectedCourse.
  on(CourseActions.deleteQuestion, (state, { questionId }) => ({
    ...state,

    loading: false,
  })),
  on(CourseActions.deleteQuestionSuccess, (state, { result }) => ({
    ...state,
    loading: false,
    course: {
      ...state.course,
      questions: (state?.course?.questions || []).filter(
        (question) => question.id !== result.entityId
      ),
    },
  })),

  // =========================================================================== Additional Info ===========================================================================

  // Action: saveAdditionalInfo
  // Description: Updates the additional information (courseInfo) for the selectedCourse.
  on(CourseActions.infosActionSuccess, (state, { result }) => ({
    ...state,
    loading: false,
    error: null,
    success: {
      message: result.message,
      code: result.code,
      entityId: result.entityId,
    },
    course: {
      ...state.course,
      courseInfos: result.data,
    },
  })),
  on(CourseActions.enrollStudentInCourseSuccess, (state, { response }) => ({
    ...state,
    success: {
      message: response?.message,
      code: response?.code,
      entityId: response?.entityId,
    },
  })),

  // =========================================================================== Success ===========================================================================

  // Action: courseActionSuccess
  // Description: Sets the success state to indicate the successful completion of a course action, and stops loading.
  on(CourseActions.courseActionSuccess, (state, { result }) => ({
    ...state,
    success: result,
    loading: false,
    error: null,
  })),

  // =========================================================================== Load Course ===========================================================================

  // Action: loadCourseByIdSuccess
  // Description: Starts loading the course data by courseId and clears current course information.
  on(CourseActions.loadCourseByIdSuccess, (state, { result }) => ({
    ...state,
    loading: false,
    error: null,
    success: {
      message: result.message,
      code: result.code,
      entityId: result.entityId,
    },
    course: result.data,
  })),
  // Action: loadCoursesSuccess
  // Description: Updates the courses array in the state with the loaded data.
  on(CourseActions.loadCoursesSuccess, (state, { result }) => ({
    ...state,
    loading: false,
    error: null,
    success: {
      message: result.message,
      code: result.code,
      entityId: result.entityId,
    },
    courses: result.data,
  })),

  // 👉 Assign instructor to course
  on(CourseActions.assignInstructorToCourse, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(CourseActions.assignInstructorToCourseSuccess, (state, { response }) => {
    const updatedCourse = response?.data
    console.log(response)

    const updatedCourses = state.courses.map((course) => {
      if (course.id === updatedCourse.id) {
        return {
          ...course,
          courseData: {
            ...course.courseData,
            ...updatedCourse.courseData, // overwrite specific fields like instructor, title, etc.
          },
          chapters: updatedCourse.chapters || course.chapters,
          questions: updatedCourse.questions || course.questions,
          mediaList: updatedCourse.mediaList || course.mediaList,
          courseInfos: updatedCourse.courseInfos || course.courseInfos,
          updatedAt: updatedCourse.updatedAt,
        }
      }
      return course
    })
    console.log(updatedCourses)

    return {
      ...state,
      loading: false,
      courses: updatedCourses,
    }
  }),
  // =========================================================================== Failure ===========================================================================

  // Action: courseActionFailure
  // Description: Handles the failure of a course action, sets loading to false, and stores the error message.
  on(CourseActions.courseActionFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
    success: null,
  })),

  // =========================================================================== Clear Error ===========================================================================

  // Action: clearCourseError
  // Description: Clears the error state to reset any previous errors.
  on(CourseActions.clearCourseError, (state) => ({
    ...state,
    error: null,
  }))
)
