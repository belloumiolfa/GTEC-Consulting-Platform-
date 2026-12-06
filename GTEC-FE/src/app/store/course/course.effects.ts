import { Injectable } from '@angular/core'
import { Actions, ofType, createEffect } from '@ngrx/effects'
import { of } from 'rxjs'
import { catchError, exhaustMap, map, switchMap, tap } from 'rxjs/operators'
import { ToastrService } from 'ngx-toastr'

import {
  createCourse,
  updateCourse,
  deleteCourse,
  addMedia,
  updateMedia,
  deleteMedia,
  createChapter,
  updateChapter,
  deleteChapter,
  createLesson,
  updateLesson,
  deleteLesson,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  saveAdditionalInfo,
  courseActionFailure,
  clearCourseError,
  courseActionSuccess,
  chapterActionSuccess,
  createActionSuccess,
  mediaActionSuccess,
  lessonActionSuccess,
  questionActionSuccess,
  infosActionSuccess,
  loadCourseById,
  loadCourseByIdSuccess,
  updateChapterActionSuccess,
  loadCourses,
  loadCoursesSuccess,
  loadCoursesFailure,
  shwoCase,
  assignInstructorToCourse,
  assignInstructorToCourseSuccess,
  deleteCourseActionSuccess,
  deleteMediaSuccess,
  deleteChapterSuccess,
  deleteLessonnSuccess,
  deleteQuestionSuccess,
  enrollStudentInCourse,
  enrollStudentInCourseSuccess,
} from './course.actions'
import { CourseServiceService } from '@/app/core/service/course-service.service'
import { AuthService } from '@/app/core/service/auth-service.service'
import { InstructorActionFailure } from '../Instructor/instructor.action'
import { CartService } from '@/app/core/service/cart.service'

@Injectable()
export class CourseEffects {
  constructor(
    private actions$: Actions,
    private courseService: CourseServiceService,
    private authService: AuthService,
    private toastr: ToastrService,
    private cartService: CartService
  ) {
    cartService.cart$.subscribe
  }

  // === Create Course Effect ===
  createCourse$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createCourse),
      exhaustMap(({ courseData }) => {
        return this.courseService.createCourse(courseData).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),

          map((result) => createActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      })
    )
  )

  // === Update Course Effect ===
  updateCourse$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateCourse),
      exhaustMap(({ courseId, courseData }) =>
        this.courseService.updateCourse(courseId, courseData).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => createActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Delete Course Effect ===
  deleteCourse$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteCourse),
      exhaustMap(({ courseId }) =>
        this.courseService.deleteCourse(courseId).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => deleteCourseActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Add Media Effect ===
  addMedia$ = createEffect(() =>
    this.actions$.pipe(
      ofType(addMedia),
      exhaustMap(({ courseId, mediaData }) =>
        this.courseService.addMedia(courseId, mediaData).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => mediaActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Update Media Effect ===
  updateMedia$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateMedia),
      exhaustMap(({ courseId, mediaData }) =>
        this.courseService.updateMedia(courseId, mediaData).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => mediaActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Delete Media Effect ===
  deleteMedia$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteMedia),
      exhaustMap(({ mediaId }) =>
        this.courseService.deleteMedia(mediaId).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => deleteMediaSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Create Chapter Effect ===
  createChapter$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createChapter),
      exhaustMap(({ courseId, chapterData }) =>
        this.courseService.createChapter(courseId, chapterData).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => chapterActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Update Chapter Effect ===
  updateChapter$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateChapter),
      exhaustMap(({ chapterId, chapterData }) =>
        this.courseService.updateChapter(chapterId, chapterData).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => updateChapterActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Delete Chapter Effect ===
  deleteChapter$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteChapter),
      exhaustMap(({ chapterId }) =>
        this.courseService.deleteChapter(chapterId).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => deleteChapterSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Create Lesson Effect ===
  createLesson$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createLesson),
      exhaustMap(({ chapterId, lessonData }) =>
        this.courseService.createLesson(chapterId, lessonData).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => lessonActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Update Lesson Effect ===
  updateLesson$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateLesson),
      exhaustMap(({ lessonId, lessonData }) =>
        this.courseService.updateLesson(lessonId, lessonData).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => lessonActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Delete Lesson Effect ===
  deleteLesson$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteLesson),
      exhaustMap(({ lessonId, chapterId }) =>
        this.courseService.deleteLesson(lessonId).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => deleteLessonnSuccess({ result, chapterId })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Create Question Effect ===
  createQuestion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createQuestion),
      exhaustMap(({ courseId, questionData }) =>
        this.courseService.createQuestion(courseId, questionData).pipe(
          tap((result) => {
            console.log(result)

            if (result) this.toastr.success(result.message)
          }),
          map((result) => questionActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Update Question Effect ===
  updateQuestion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateQuestion),
      exhaustMap(({ questionId, questionData }) =>
        this.courseService.updateQuestion(questionId, questionData).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => questionActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Delete Question Effect ===
  deleteQuestion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteQuestion),
      exhaustMap(({ questionId }) =>
        this.courseService.deleteQuestion(questionId).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => deleteQuestionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Save Additional Info Effect ===
  saveAdditionalInfo$ = createEffect(() =>
    this.actions$.pipe(
      ofType(saveAdditionalInfo),
      exhaustMap(({ courseId, courseInfo }) =>
        this.courseService.saveAdditionalInfo(courseId, courseInfo).pipe(
          tap((result) => {
            console.log(result)

            if (result) this.toastr.success(result.message)
          }),
          map((result) => infosActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )

  // === Update Course Effect ===
  showCase$ = createEffect(() =>
    this.actions$.pipe(
      ofType(shwoCase),
      exhaustMap(({ courseId }) =>
        this.courseService.showCase(courseId).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((result) => createActionSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )
  // === Load Course by ID Effect ===
  loadCourseById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadCourseById),
      exhaustMap(({ courseId }) =>
        this.authService.getCourse(courseId).pipe(
          tap((result) => {
            //console.log(result)
            //if (result) this.toastr.success(result.message)
          }),
          map((result) => loadCourseByIdSuccess({ result })),
          catchError((error) => of(courseActionFailure({ error })))
        )
      )
    )
  )
  // 📌 6. Assign instructor to course
  assignInstructorToCourse$ = createEffect(() =>
    this.actions$.pipe(
      ofType(assignInstructorToCourse),
      exhaustMap(({ instructorId, courseId }) =>
        this.courseService
          .assignInstructorToCourse(courseId, instructorId)
          .pipe(
            tap((result) => {
              if (result) this.toastr.success(result.message)
            }),
            map((response) => assignInstructorToCourseSuccess({ response })),
            catchError((error) =>
              of(
                InstructorActionFailure({
                  error,
                })
              )
            )
          )
      )
    )
  ) // 📌 6. Enroll Student In Course
  enrollStudentInCourse$ = createEffect(() =>
    this.actions$.pipe(
      ofType(enrollStudentInCourse),
      exhaustMap(({ studentId, courseId }) =>
        this.courseService.enrollStudentInCourse(studentId, courseId).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((response) => enrollStudentInCourseSuccess({ response })),
          catchError((error) =>
            of(
              InstructorActionFailure({
                error,
              })
            )
          )
        )
      )
    )
  )

  // === General Failure Handler ===
  courseActionFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(courseActionFailure),
        tap((action) => {
          const errorMessage =
            action.error['message'] || 'An unexpected error occurred'
          this.toastr.error(errorMessage)
        })
      ),
    { dispatch: false }
  )

  // === Clear Course Error Effect ===
  clearCourseError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(clearCourseError),
        tap(() => {
          // Optional: Reset any other error state or UI elements
        })
      ),
    { dispatch: false }
  )

  /************************************************************************************************************************************************** */

  loadCourses$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadCourses),
      switchMap(() =>
        this.authService.getCourses().pipe(
          tap((result) => {
            //if (result) this.toastr.success(result.message)
          }),

          map((result) => loadCoursesSuccess({ result })),
          catchError((error) => of(loadCoursesFailure({ error })))
        )
      )
    )
  )
}
