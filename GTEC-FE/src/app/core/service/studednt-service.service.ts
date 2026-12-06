import { environment } from '@/environments/environment'
import { HttpClient } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { Course, Success } from '../models/course.model'
import {
  Enrollement,
  StudentData,
  StudentEnrollements,
  StudentInfo,
  StudentProfile,
} from '../models/student.model'
import { Passwords } from '../models/user.model'

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  private baseUrl = environment.apiBaseUrl + '/students'

  constructor(private http: HttpClient) {}

  /** GET /students/profile/{userId} */
  getProfile(userId: number): Observable<Success<StudentProfile>> {
    return this.http.get<Success<StudentProfile>>(
      `${this.baseUrl}/profile/${userId}`
    )
  }

  /** POST /students/profile/{userId} */
  saveProfile(userId: number, studentData: StudentData) {
    const formData = new FormData()

    // flat fields
    formData.append('firstName', studentData?.firstName!)
    formData.append('lastName', studentData?.lastName!)
    formData.append('email', studentData?.email!)
    formData.append('phone', studentData?.phone!)

    formData.append('location', studentData?.location!)
    formData.append('resume', studentData?.resume!)
    ;(studentData?.education ?? []).forEach((e) =>
      formData.append('education', e)
    )

    // file
    if (studentData?.photo instanceof File) {
      formData.append('photo', studentData?.photo, studentData?.photo.name)
    }

    return this.http.post<Success<StudentProfile>>(
      `${this.baseUrl}/profile/${userId}`,
      formData
    )
  }

  updatePassword(payload: Passwords): Observable<Success<void>> {
    return this.http.put<Success<void>>(`${this.baseUrl}/password`, payload)
  }

  updateStatus(
    studentId: number | undefined,
    courseId: number | undefined,
    status: string
  ): Observable<Success<void>> {
    return this.http.put<Success<void>>(
      `${this.baseUrl}/enrollment-status/${studentId}/${courseId}`,
      status
    )
  }
  deleteStudent(studentId: number | undefined): Observable<Success<void>> {
    return this.http.delete<Success<void>>(`${this.baseUrl}/${studentId}`)
  }

  getEnrollmentsByCourse(
    courseId: number | null | undefined
  ): Observable<Success<Enrollement[]>> {
    return this.http.get<Success<Enrollement[]>>(
      `${this.baseUrl}/enrollments/${courseId}`,
      {}
    )
  }
  getAllEnrollments(): Observable<Success<Enrollement[]>> {
    return this.http.get<Success<Enrollement[]>>(
      `${this.baseUrl}/enrollments`,
      {}
    )
  }

  getStudents(): Observable<Success<StudentInfo[]>> {
    return this.http.get<Success<StudentInfo[]>>(`${this.baseUrl}/`)
  }

  blockStudent(id: number) {
    return this.http.post<Success<void>>(`${this.baseUrl}/${id}/block`, {})
  }

  updateStudent(id: number, payload: Partial<StudentInfo>) {
    return this.http.put<Success<void>>(`${this.baseUrl}/${id}`, payload)
  }
  getStudentEnrollements(
    studentId: number
  ): Observable<Success<StudentEnrollements[]>> {
    return this.http.get<Success<StudentEnrollements[]>>(
      `${this.baseUrl}/current-enrollments/${studentId}`
    )
  }

  // favorite
  addCourseToFavorites(
    studentId: number,
    courseId: number
  ): Observable<Success<void>> {
    return this.http.put<Success<void>>(
      `${this.baseUrl}/favorites/${studentId}/${courseId}`,
      {}
    )
  }

  removeCourseFromFavorites(
    studentId: number,
    courseId: number
  ): Observable<Success<void>> {
    const url = `${this.baseUrl}/favorites/${studentId}/${courseId}`
    return this.http.delete<Success<void>>(url)
  }

  listFavoriteCourses(studentId: number): Observable<Success<Course[]>> {
    const url = `${this.baseUrl}/${studentId}/favorites`
    return this.http.get<Success<Course[]>>(url)
  }
}
