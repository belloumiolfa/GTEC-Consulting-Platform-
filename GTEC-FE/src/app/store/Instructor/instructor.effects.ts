import { Injectable } from '@angular/core'
import { Actions, createEffect, ofType } from '@ngrx/effects'
import { catchError, map, exhaustMap, of, tap } from 'rxjs'
import * as InstructorActions from './instructor.action'
import { InstructorServiceService } from '@/app/core/service/instructor-service.service'
import { ToastrService } from 'ngx-toastr'
import {
  InstructorActionFailure,
  requestInstructor,
  requestInstructorSuccess,
} from './instructor.action'

@Injectable()
export class InstructorEffects {
  constructor(
    private actions$: Actions,
    private instructorService: InstructorServiceService,
    private toastr: ToastrService
  ) {}

  // 🔄 1. Request to become an instructor
  requestInstructor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(requestInstructor),
      exhaustMap(({ request }) => {
        console.log('InstructorEffects', request)
        return this.instructorService.requestInstructor(request).pipe(
          tap((result) => {
            console.log(result)
            if (result) this.toastr.success(result.message)
          }),
          map((response) => requestInstructorSuccess({ response })),
          catchError((error) =>
            of(
              InstructorActionFailure({
                error,
              })
            )
          )
        )
      })
    )
  )

  // 📥 2. Load all instructor requests
  loadInstructorRequests$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InstructorActions.loadInstructorRequests),
      exhaustMap(() =>
        this.instructorService.getRequests().pipe(
          tap((result) => {
            //  if (result) this.toastr.success(result.message)
          }),
          map((response) =>
            InstructorActions.loadInstructorRequestsSuccess({ response })
          ),
          catchError((error) =>
            of(
              InstructorActions.InstructorActionFailure({
                error: error,
              })
            )
          )
        )
      )
    )
  )

  // 🔁 3. Accept or Reject instructor request
  toggleInstructorRequestStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InstructorActions.toggleInstructorRequestStatus),
      exhaustMap(({ requestId, status }) =>
        this.instructorService.acceptOrRejectRequest(requestId, status).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((response) =>
            InstructorActions.toggleInstructorRequestStatusSuccess({ response })
          ),
          catchError((error) =>
            of(
              InstructorActions.InstructorActionFailure({
                error,
              })
            )
          )
        )
      )
    )
  )

  // 🔍 4. Get instructor by ID
  getInstructorById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InstructorActions.getInstructorById),
      exhaustMap(({ requestId }) =>
        this.instructorService.getInstructorsById(requestId).pipe(
          tap((result) => {
            if (result) this.toastr.success(result.message)
          }),
          map((response) =>
            InstructorActions.getInstructorByIdSuccess({ response })
          ),
          catchError((error) =>
            of(
              InstructorActions.InstructorActionFailure({
                error,
              })
            )
          )
        )
      )
    )
  )

  // ✅ 5. Get all accepted instructors
  loadAcceptedInstructors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InstructorActions.loadAcceptedInstructors),
      exhaustMap(() =>
        this.instructorService.getAcceptedInstructors().pipe(
          tap((result) => {
            console.log(result)

            // if (result) this.toastr.success(result.message)
          }),
          map((response) =>
            InstructorActions.loadAcceptedInstructorsSuccess({ response })
          ),
          catchError((error) =>
            of(
              InstructorActions.InstructorActionFailure({
                error,
              })
            )
          )
        )
      )
    )
  )

  // 🔄 . Save an instructor
  /*   saveInstructor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InstructorActions.saveInstructor),
      exhaustMap(({ instructorId, instructorData }) => {
        return this.instructorService
          .saveInstructor(instructorId, instructorData)
          .pipe(
            tap((result) => {
              console.log(result)
              if (result) this.toastr.success(result.message)
            }),
            map((response) =>
              InstructorActions.saveInstructorSuccess({ response })
            ),
            catchError((error) =>
              of(
                InstructorActionFailure({
                  error: { saveInstructor: error },
                })
              )
            )
          )
      })
    )
  ) */

  // x. ...
}
