import {
  RequestData,
  InstructorData,
  Success,
  RequestResponse,
} from '@/app/core/models/instructor.model'
import { createAction, props } from '@ngrx/store'

// 👉 Request to become an instructor
export const requestInstructor = createAction(
  '[Instructor] Request Instructor',
  props<{ request: RequestData }>()
)

export const requestInstructorSuccess = createAction(
  '[Instructor] Request Instructor Success',
  props<{ response: Success<RequestResponse> }>()
)

// 👉 Get all instructor requests
export const loadInstructorRequests = createAction('[Instructor] Load Requests')

export const loadInstructorRequestsSuccess = createAction(
  '[Instructor] Load Requests Success',
  props<{ response: Success<RequestResponse[]> }>()
)

// 👉 Accept or Reject Instructor Request
export const toggleInstructorRequestStatus = createAction(
  '[Instructor] Toggle Request Status',
  props<{ requestId: number; status: string }>()
)

export const toggleInstructorRequestStatusSuccess = createAction(
  '[Instructor] Toggle Request Status Success',
  props<{ response: Success<RequestResponse> }>()
)

// 👉 Get instructor request by ID
export const getInstructorById = createAction(
  '[Instructor] Get By ID',
  props<{ requestId: number }>()
)

export const getInstructorByIdSuccess = createAction(
  '[Instructor] Get By ID Success',
  props<{ response: Success<InstructorData> }>()
)

// 👉 Get all accepted instructors
export const loadAcceptedInstructors = createAction(
  '[Instructor] Load Accepted Instructors'
)

export const loadAcceptedInstructorsSuccess = createAction(
  '[Instructor] Load Accepted Instructors Success',
  props<{ response: Success<InstructorData[]> }>()
)

// 👉 Assign instructor to course
export const assignInstructorToCourse = createAction(
  '[Instructor] Assign Instructor to Course',
  props<{ instructorId: number; courseId: number }>()
)

export const assignInstructorToCourseSuccess = createAction(
  '[Instructor] Assign Instructor to Course Success',
  props<{ response: Success<InstructorData> }>()
)

// 👉 Save an instructor
/* export const saveInstructor = createAction(
  '[Instructor] Save Instructor',
  props<{ instructorId: number; instructorData: InstructorData }>()
)

export const saveInstructorSuccess = createAction(
  '[Instructor] Save Instructor Success',
  props<{ response: Success<InstructorData> }>()
)
 */
// === General Failure Actions ===

export const InstructorActionFailure = createAction(
  '[Instructor] Action Failure',
  props<{ error: { [key: string]: string } }>()
)

export const clearInstructorError = createAction('[Instructor] Clear Error')
