import type { ActionReducerMap } from '@ngrx/store'
import {
  authenticationReducer,
  type AuthenticationState,
} from './authentication/authentication.reducer'
import { courseReducer, type CourseState } from './course/course.reducer'
import {
  instructorReducer,
  InstructorState,
} from './Instructor/instructor.reducer'

export type RootReducerState = {
  authentication: AuthenticationState
  course: CourseState
  instructor: InstructorState
}

export const rootReducer: ActionReducerMap<RootReducerState> = {
  authentication: authenticationReducer,
  course: courseReducer,
  instructor: instructorReducer,
  // auther reducer ....
}
