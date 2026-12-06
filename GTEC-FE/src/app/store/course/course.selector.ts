import { createFeatureSelector, createSelector } from '@ngrx/store'
import { CourseState } from './course.reducer'
import { Course } from '@/app/core/models/course.model'

// Root selector for course feature
export const selectCourseState = createFeatureSelector<CourseState>('course')

export const selectCourseEntities = createSelector(selectCourseState, (state) =>
  (state.courses ?? []).reduce(
    (acc, c) => {
      acc[c.id!] = c
      return acc
    },
    {} as Record<number, Course>
  )
)

// Individual selectors
export const selectAllCourses = createSelector(
  selectCourseState,
  (state) => state.courses
)

export const selectCourse = createSelector(
  selectCourseState,
  (state) => state.course
)
export const selectCourseChapters = createSelector(
  selectCourse,
  (course) => course?.chapters
)
export const selectChapter = (id: number | undefined) =>
  createSelector(selectCourseState, (state) =>
    state.course?.chapters?.find((ch) => ch.id === id)
  )

export const selectCourseChaptersLessons = (id: number | undefined) =>
  createSelector(selectCourseState, (state) => {
    const chapter = state.course?.chapters?.find((chap) => chap.id === id)
    return chapter?.lessons ?? undefined
  })
export const selectLesson = (
  chapterId: number | undefined,
  lessonId: number | undefined
) =>
  createSelector(selectCourseState, (state) => {
    if (!chapterId || !lessonId) return undefined
    const chapter = state.course?.chapters?.find(
      (chap) => chap.id === chapterId
    )
    const lesson = chapter?.lessons?.find((les) => les.id === lessonId)
    return lesson
  })
export const selectCourseQuestions = createSelector(
  selectCourseState,
  (state) => state.course?.questions
)
export const selectCourseInfos = createSelector(
  selectCourseState,
  (state) => state.course?.courseInfos
)

export const selectCourseLoading = createSelector(
  selectCourseState,
  (state) => state.loading
)

export const selectCourseError = createSelector(
  selectCourseState,
  (state) => state.error
)

export const selectCourseCreateSuccess = createSelector(
  selectCourseState,
  (state) => state.success
)
export const selectCourseTitlesAndIds = createSelector(
  selectAllCourses,
  (courses) =>
    courses?.map((course) => ({
      id: course.id,
      title: course?.courseData?.title,
    })) ?? []
)

export const selectCoursesByCategory = (categoryKey: string) =>
  createSelector(selectAllCourses, (courses: Course[]) => {
    if (!categoryKey) return courses ?? []

    return (courses ?? []).filter(
      (course) => course?.courseData?.category === categoryKey
    )
  })
