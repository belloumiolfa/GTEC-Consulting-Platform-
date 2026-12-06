import { createReducer, on } from '@ngrx/store'
import * as InstructorActions from './instructor.action'
import {
  InstructorData,
  RequestResponse,
  Success,
} from '@/app/core/models/instructor.model'

// 1️⃣ Define the state shape
export interface InstructorState {
  loading: boolean
  error: { [key: string]: string } | null
  // become instructor response
  instructor?: InstructorData | null
  requests: RequestResponse[]
  accepted: InstructorData[]
}

// 2️⃣ Initial state
export const initialInstructorState: InstructorState = {
  loading: false,
  error: null,
  instructor: null,
  requests: [],
  accepted: [],
}

// 3️⃣ Create the reducer
export const instructorReducer = createReducer(
  initialInstructorState,

  // 👉 Request to become an instructor
  on(InstructorActions.requestInstructor, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(InstructorActions.requestInstructorSuccess, (state, { response }) => ({
    ...state,
    loading: false,
    //instructor: response.data,
  })),

  // 👉 Load all instructor requests
  on(InstructorActions.loadInstructorRequests, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(
    InstructorActions.loadInstructorRequestsSuccess,
    (state, { response }) => ({
      ...state,
      loading: false,
      requests: response.data,
    })
  ),

  // 👉 Accept or reject instructor request
  on(InstructorActions.toggleInstructorRequestStatus, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(
    InstructorActions.toggleInstructorRequestStatusSuccess,
    (state, { response }) => ({
      ...state,
      loading: false,
      // Replace the updated instructor in the list
      requests: state.requests.map((req) =>
        req.id === response.data.id ? response.data : req
      ),
    })
  ),

  // 👉 Get instructor by ID
  on(InstructorActions.getInstructorById, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(InstructorActions.getInstructorByIdSuccess, (state, { response }) => ({
    ...state,
    loading: false,
    instructor: response.data,
  })),

  // 👉 Load accepted instructors
  on(InstructorActions.loadAcceptedInstructors, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(
    InstructorActions.loadAcceptedInstructorsSuccess,
    (state, { response }) => ({
      ...state,
      loading: false,
      accepted: response?.data ? [...response.data] : [],
    })
  ),

  // ❌ Global error handler
  on(InstructorActions.InstructorActionFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ✅ Clear error
  on(InstructorActions.clearInstructorError, (state) => ({
    ...state,
    error: null,
  }))
)
