import { environment } from '@/environments/environment'
import { HttpClient } from '@angular/common/http'
import { Injectable } from '@angular/core'
import {
  RequestData,
  InstructorData,
  Success,
  RequestResponse,
} from '../models/instructor.model'
import { Observable } from 'rxjs'
import { Course, MediaResponse } from '../models/course.model'

@Injectable({
  providedIn: 'root',
})
export class InstructorServiceService {
  private baseUrl = environment.apiBaseUrl + ''

  constructor(private http: HttpClient) {}

  requestInstructor(
    instructorRequest: RequestData
  ): Observable<Success<RequestResponse>> {
    console.log('InstructorServiceService : ', instructorRequest)

    return this.http.post<Success<RequestResponse>>(
      `${this.baseUrl}/auth/instructors/requests`,
      instructorRequest
    )
  }

  getRequests(): Observable<Success<RequestResponse[]>> {
    return this.http.get<Success<RequestResponse[]>>(
      `${this.baseUrl}/instructors/requests`
    )
  }

  acceptOrRejectRequest(
    requestId: number,
    status: string
  ): Observable<Success<RequestResponse>> {
    return this.http.put<Success<RequestResponse>>(
      `${this.baseUrl}/instructors/requests/${requestId}?status=${status}`,
      {}
    )
  }

  getInstructorsById(requestId: number): Observable<Success<InstructorData>> {
    return this.http.get<Success<InstructorData>>(
      `${this.baseUrl}/instructors/requests/${requestId}`
    )
  }

  getAcceptedInstructors(): Observable<Success<InstructorData[]>> {
    return this.http.get<Success<InstructorData[]>>(
      `${this.baseUrl}/auth/instructors`
    )
  }
  getAcceptedInstructorById(
    instructorId: number
  ): Observable<Success<any>> {
    return this.http.get<Success<any>>(
      `${this.baseUrl}/auth/instructors/${instructorId}`
    )
  }

  saveInstructor(
    instructorId: number | null,
    instructorData: any
  ): Observable<Success<InstructorData>> {
    console.log(instructorId)

   
    const url = instructorId
      ? `${this.baseUrl}/instructors/create/${instructorId}`
      : `${this.baseUrl}/instructors/create` // Adjust if you allow null ID to mean create new

    console.log(url)

    // Now send the formData to the backend
    return this.http.post<Success<InstructorData>>(url, instructorData)
  }

  getInstructorCourses(
    instructorId: number | null
  ): Observable<Success<Course[]>> {
    // Now send the formData to the backend
    return this.http.get<Success<Course[]>>(
      `${this.baseUrl}/auth/instructors/courses/${instructorId}`
    )
  }

  savePhoto(
    instructorId: number | undefined,
    file: File | null
  ): Observable<Success<MediaResponse>> {
    const formData = new FormData()
    formData.append('file', file!)

    return this.http.post<Success<MediaResponse>>(
      `${this.baseUrl}/instructors/photo/${instructorId}`,
      formData
    )
  }
}
