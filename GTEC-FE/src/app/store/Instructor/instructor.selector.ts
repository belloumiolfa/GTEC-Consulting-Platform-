import { createFeatureSelector, createSelector } from '@ngrx/store'
import { InstructorState } from './instructor.reducer'

// 📍 Step 1: Feature key
export const selectInstructorState =
  createFeatureSelector<InstructorState>('instructor')
// ✅ Loading status
export const selectInstructorLoading = createSelector(
  selectInstructorState,
  (state) => state.loading
)

// ✅ Error (if any)
export const selectInstructorError = createSelector(
  selectInstructorState,
  (state) => state.error
)

// ✅ Selected single instructor (view or edit)
export const selectCurrentInstructor = createSelector(
  selectInstructorState,
  (state) => state.instructor
)

// ✅ All instructor requests
export const selectInstructorRequests = createSelector(
  selectInstructorState,
  (state) => state.requests
)

// ✅ Accepted instructors list
export const selectAcceptedInstructors = createSelector(
  selectInstructorState,
  (state) => state.accepted
)

// ✅ Accepted instructor by id
export const selectAcceptedInstructorById = (id: number) =>
  createSelector(selectAcceptedInstructors, (instructors) =>
    instructors.find((instructor) => instructor.id === id)
  )
