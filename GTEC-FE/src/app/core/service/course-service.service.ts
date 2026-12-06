import { HttpClient } from '@angular/common/http'
import { Injectable } from '@angular/core'
import {
  ChapterData,
  ChapterResponse,
  Course,
  CourseData,
  CourseInfo,
  CourseResponse,
  Demand,
  LessonData,
  LessonResponse,
  MediaData,
  MediaResponse,
  QuestionData,
  QuestionResponse,
  Success,
} from '../models/course.model'
import { Observable } from 'rxjs'
import { environment } from '@/environments/environment'
import { UserData } from '../models/user.model'
import { StudentInfo } from '../models/student.model'

@Injectable({
  providedIn: 'root',
})
export class CourseServiceService {
  private baseUrl = environment.apiBaseUrl + '/courses'

  constructor(private http: HttpClient) {}

  // 1. Create Course
  createCourse(courseData: CourseData): Observable<Success<CourseResponse>> {
    return this.http.post<Success<CourseResponse>>(
      `${this.baseUrl}/create`,
      courseData
    )
  }

  // 2. Update Course
  updateCourse(
    courseId: number,
    courseData: CourseData
  ): Observable<Success<CourseResponse>> {
    return this.http.put<Success<CourseResponse>>(
      `${this.baseUrl}/${courseId}`,
      courseData
    )
  }

  // 3. Delete Course
  deleteCourse(courseId: number | undefined): Observable<Success<any>> {
    return this.http.delete<Success<any>>(`${this.baseUrl}/${courseId}`)
  }

  // 4. Add Media
  addMedia(
    courseId: number | null,
    mediaData: MediaData[]
  ): Observable<Success<MediaResponse[]>> {
    const formData = new FormData()

    // 1. Append mediaData as a JSON blob
    formData.append(
      'mediaData',
      new Blob([JSON.stringify(mediaData)], { type: 'application/json' })
    )

    // 2. Append files (if MediaResponse)
    mediaData.forEach((media) => {
      if (media.file) {
        formData.append('files', media.file, media.file.name)
      }
    })

    // 3. Make the POST request
    return this.http.post<Success<MediaResponse[]>>(
      `${this.baseUrl}/media/${courseId}`,
      formData
    )
  }

  // 5. Update Media
  updateMedia(
    courseId: number | null,
    mediaData: MediaData[]
  ): Observable<Success<MediaResponse[]>> {
    const formData = new FormData()

    // 1. Append mediaData as a JSON blob
    formData.append(
      'mediaData',
      new Blob([JSON.stringify(mediaData)], { type: 'application/json' })
    )

    // 2. Append files (if MediaResponse)
    mediaData.forEach((media) => {
      if (media.file) {
        formData.append('files', media.file, media.file.name)
      }
    })
    return this.http.put<Success<MediaResponse[]>>(
      `${this.baseUrl}/media/${courseId}`,
      formData
    )
  }

  // 6. Delete Media
  deleteMedia(mediaId: number): Observable<Success<any>> {
    return this.http.delete<Success<any>>(`${this.baseUrl}/media/${mediaId}`)
  }

  // 7. Create Chapter
  createChapter(
    courseId: number | null,
    chapterData: ChapterData
  ): Observable<Success<ChapterResponse>> {
    return this.http.post<Success<ChapterResponse>>(
      `${this.baseUrl}/chapter/${courseId}`,
      chapterData
    )
  }

  // 8. Update Chapter
  updateChapter(
    chapterId: number | undefined,
    chapterData: ChapterData
  ): Observable<Success<ChapterResponse>> {
    return this.http.put<Success<ChapterResponse>>(
      `${this.baseUrl}/chapter/${chapterId}`,
      chapterData
    )
  }

  // 9. Delete Chapter
  deleteChapter(chapterId: number): Observable<Success<any>> {
    return this.http.delete<Success<any>>(
      `${this.baseUrl}/chapter/${chapterId}`
    )
  }

  // 10. Create Lesson
  createLesson(
    chapterId: number,
    lessonData: LessonData
  ): Observable<Success<LessonResponse>> {
    const formData = new FormData()
    formData.append('title', lessonData.title)
    formData.append('content', lessonData.content)
    formData.append('duration', lessonData.duration?.toString() || '0')
    formData.append('access', lessonData.access?.toString())
    formData.append('mediaType', lessonData.mediaType)

    if (lessonData.mediaType === 'link') {
      formData.append('mediaUrl', lessonData?.mediaUrl!)
    } else if (lessonData.mediaFile) {
      formData.append('mediaFile', lessonData.mediaFile)
    }

    return this.http.post<Success<LessonResponse>>(
      `${this.baseUrl}/lesson/${chapterId}`,
      formData // ✅ Send FormData
    )
  }

  // 11. Update Lesson
  updateLesson(
    lessonId: number | undefined,
    lessonData: LessonData
  ): Observable<Success<any>> {
    const formData = new FormData()
    formData.append('title', lessonData.title)
    formData.append('content', lessonData.content)
    formData.append('duration', lessonData.duration?.toString() || '0')
    formData.append('access', lessonData.access?.toString())
    formData.append('mediaType', lessonData.mediaType)

    if (lessonData.mediaType === 'link') {
      formData.append('mediaUrl', lessonData.mediaUrl || '')
    } else if (lessonData.mediaFile) {
      formData.append('mediaFile', lessonData.mediaFile)
    }

    return this.http.put<Success<any>>(
      `${this.baseUrl}/lesson/${lessonId}`,
      formData
    )
  }

  // 12. Delete Lesson
  deleteLesson(lessonId: number): Observable<Success<any>> {
    return this.http.delete<Success<any>>(`${this.baseUrl}/lesson/${lessonId}`)
  }

  // 13. Save Additional Info
  saveAdditionalInfo(
    courseId: number,
    info: CourseInfo
  ): Observable<Success<any>> {
    return this.http.post<Success<any>>(
      `${this.baseUrl}/infos/${courseId}`,
      info
    )
  }

  // 14. Create Question
  createQuestion(
    chapterId: number,
    questionData: QuestionData
  ): Observable<Success<QuestionResponse>> {
    console.log(questionData)

    return this.http.post<Success<QuestionResponse>>(
      `${this.baseUrl}/question/${chapterId}`,
      questionData
    )
  }

  // 15. Update Question
  updateQuestion(
    questionId: number | undefined,
    questionData: QuestionData
  ): Observable<Success<QuestionResponse>> {
    return this.http.put<Success<QuestionResponse>>(
      `${this.baseUrl}/question/${questionId}`,
      questionData
    )
  }

  // 16. Delete Question
  deleteQuestion(questionId: number): Observable<Success<any>> {
    return this.http.delete<Success<any>>(
      `${this.baseUrl}/question/${questionId}`
    )
  }

  // 17. Get Course
  /*   getCourse(courseId: number): Observable<Success<Course>> {
    return this.http.get<Success<Course>>(`${this.baseUrl}/${courseId}`)
  }
 */
  // . show in the showcase
  showCase(courseId: number | undefined): Observable<Success<CourseResponse>> {
    return this.http.put<Success<CourseResponse>>(
      `${this.baseUrl}/showCase/${courseId}`,
      {}
    )
  }

  //
  assignInstructorToCourse(
    courseId: number,
    instructorId: number
  ): Observable<Success<Course>> {
    return this.http.post<Success<Course>>(
      `${this.baseUrl}/instructors/assign/${instructorId}/${courseId}`,
      {}
    )
  }

  enrollStudentInCourse(
    studentId: number | undefined,
    courseId: number | undefined
  ): Observable<Success<UserData>> {
    return this.http.post<Success<UserData>>(
      `${this.baseUrl}/enroll/${studentId}/${courseId}`,
      {}
    )
  }
  getDemands(): Observable<Success<Demand[]>> {
    return this.http.get<Success<Demand[]>>(`${this.baseUrl}/demands`)
  }
}
