import {
  ChapterData,
  ChapterResponse,
  Course,
  CourseData,
  CourseInfo,
  CourseInfoResponse,
  CourseResponse,
  LessonData,
  LessonResponse,
  MediaData,
  MediaResponse,
  QuestionData,
  QuestionResponse,
  Success,
} from '@/app/core/models/course.model'
import { StudentInfo } from '@/app/core/models/student.model'
import { createAction, props } from '@ngrx/store'

// ======================================= Course CRUD =======================================
export const createCourse = createAction(
  '[Course] Create Course Data',
  props<{ courseData: CourseData }>()
)
export const updateCourse = createAction(
  '[Course] Update Course Data',
  props<{ courseId: number; courseData: CourseData }>()
)
export const shwoCase = createAction(
  '[Course] SouwCase Course Data',
  props<{ courseId: number | undefined }>()
)

export const deleteCourse = createAction(
  '[Course] Delete Course Data',
  props<{ courseId: number | undefined }>()
)
export const deleteCourseActionSuccess = createAction(
  '[Course] Delete Course Data Success',
  props<{ result: Success<CourseResponse> }>()
)

export const createActionSuccess = createAction(
  '[Course] Action Course Data Success',
  props<{ result: Success<CourseResponse> }>()
)

// ======================================= Media Actions =======================================
export const addMedia = createAction(
  '[Course] Add Media',
  props<{ courseId: number | null; mediaData: MediaData[] }>()
)
export const updateMedia = createAction(
  '[Course] Update Media',
  props<{ courseId: number | null; mediaData: MediaData[] }>()
)
export const deleteMedia = createAction(
  '[Course] Delete Media',
  props<{ mediaId: number }>()
)
export const deleteMediaSuccess = createAction(
  '[Course] Delete Media Success ',
  props<{ result: Success<any> }>()
)
export const mediaActionSuccess = createAction(
  '[Course] Action Media Success',
  props<{ result: Success<MediaResponse[]> }>()
)

// ======================================= Chapter Actions =======================================
export const createChapter = createAction(
  '[Course] Create Chapter',
  props<{ courseId: number | null; chapterData: ChapterData }>()
)
export const updateChapter = createAction(
  '[Course] Update Chapter',
  props<{ chapterId: number | undefined; chapterData: ChapterData }>()
)
export const deleteChapter = createAction(
  '[Course] Delete Chapter',
  props<{ chapterId: number }>()
)
export const chapterActionSuccess = createAction(
  '[Course] Action Chapter Success',
  props<{ result: Success<ChapterResponse> }>()
)
export const updateChapterActionSuccess = createAction(
  '[Course] Action Update Chapter Success',
  props<{ result: Success<ChapterResponse> }>()
)
export const deleteChapterSuccess = createAction(
  '[Course] Delete Chapter Success',
  props<{ result: Success<ChapterResponse> }>()
)

// ======================================= Lesson Actions =======================================
export const createLesson = createAction(
  '[Course] Create Lesson',
  props<{ chapterId: number; lessonData: LessonData }>()
)
export const updateLesson = createAction(
  '[Course] Update Lesson',
  props<{ lessonId: number | undefined; lessonData: LessonData }>()
)
export const deleteLesson = createAction(
  '[Course] Delete Lesson',
  props<{ lessonId: number; chapterId: number | undefined }>()
)
export const lessonActionSuccess = createAction(
  '[Course API] Lesson Action Success',
  props<{ result: Success<LessonResponse> }>()
)
export const deleteLessonnSuccess = createAction(
  '[Course API] Delete Lesson Success',
  props<{ result: Success<LessonResponse>; chapterId: number | undefined }>()
)

// ======================================= Question Actions =======================================
export const createQuestion = createAction(
  '[Course] Create Question',
  props<{ courseId: number; questionData: QuestionData }>()
)
export const updateQuestion = createAction(
  '[Course] Update Question',
  props<{ questionId: number | undefined; questionData: QuestionData }>()
)
export const deleteQuestion = createAction(
  '[Course] Delete Question',
  props<{ questionId: number }>()
)
export const questionActionSuccess = createAction(
  '[Course API] Question Action Success',
  props<{ result: Success<QuestionResponse> }>()
)
export const deleteQuestionSuccess = createAction(
  '[Course API] Delete Question Success',
  props<{ result: Success<QuestionResponse> }>()
)

// ======================================= Additional Info =======================================
export const saveAdditionalInfo = createAction(
  '[Course] Save Additional Info',
  props<{ courseId: number; courseInfo: CourseInfo }>()
)
export const infosActionSuccess = createAction(
  '[Course API] Infos Action Success',
  props<{ result: Success<CourseInfoResponse> }>()
)

// ======================================= Load Course by ID =======================================
export const loadCourseById = createAction(
  '[Course] Load Course by ID',
  props<{ courseId: number }>()
)
export const loadCourseByIdSuccess = createAction(
  '[Course] Load Course by ID Success',
  props<{ result: Success<Course> }>()
)
// ======================================= Assign instructor to course =======================================
export const assignInstructorToCourse = createAction(
  '[Instructor] Assign Instructor to Course',
  props<{ instructorId: number; courseId: number }>()
)

export const assignInstructorToCourseSuccess = createAction(
  '[Instructor] Assign Instructor to Course Success',
  props<{ response: Success<any> }>()
)
// ======================================= enrollStudentInCourse =======================================
export const enrollStudentInCourse = createAction(
  '[Student] Enroll Student In Course',
  props<{ studentId: number | undefined; courseId: number | undefined }>()
)

export const enrollStudentInCourseSuccess = createAction(
  '[Student] Enroll Student In Course Success',
  props<{ response: Success<any> }>()
)
// ======================================= get enrolled students  =======================================
export const enrolledStudentInCourse = createAction(
  '[Course] Save Additional Info',
  props<{ courseId: number | undefined }>()
)
export const enrolledStudentInCourseSuccess = createAction(
  '[Course API] Infos Action Success',
  props<{ result: Success<StudentInfo[]> }>()
)

// ======================================= General Success & Failure Actions =======================================
export const courseActionSuccess = createAction(
  '[Course] Action Success',
  props<{ result: Success<any> }>()
)

export const courseActionFailure = createAction(
  '[Course] Action Failure',
  props<{ error: { [key: string]: string } }>()
)

export const clearCourseError = createAction('[Course] Clear Error')

/* ============================================================================================================================================================ */
export const loadCourses = createAction('[Course] Load Courses')

export const loadCoursesSuccess = createAction(
  '[Course] Load Courses Success',
  props<{ result: Success<Course[]> }>()
)

export const loadCoursesFailure = createAction(
  '[Course] Load Courses Failure',
  props<{ error: any }>()
)
