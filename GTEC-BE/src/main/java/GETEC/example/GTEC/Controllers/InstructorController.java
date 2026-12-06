package GETEC.example.GTEC.Controllers;

import GETEC.example.GTEC.DTOs.Course.Requests.CourseData;
import GETEC.example.GTEC.DTOs.Course.Requests.MediaData;
import GETEC.example.GTEC.DTOs.Instructor.Requests.InstructorData;
import GETEC.example.GTEC.DTOs.Instructor.Requests.InstructorRequest;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.Services.InstructorServices;
import GETEC.example.GTEC.Validations.SequenceValidation;
import com.fasterxml.jackson.core.JsonProcessingException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Validated
public class InstructorController {
    private final InstructorServices instructorServices;

    // 1. create instructor by request
    @PostMapping("/auth/instructors/requests")
    public ResponseEntity<Success> createInstructorByRequest(
            @Validated(SequenceValidation.Ordered.class) @RequestBody InstructorRequest instructorRequest,
            Locale locale) {
        Success response = instructorServices.createByRequest(instructorRequest, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // get requests
    @GetMapping("/instructors/requests")
    public ResponseEntity<Success> getRequest( Locale locale) {
        Success response = instructorServices.getRequests(locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // accept/reject requests
    @PutMapping("instructors/requests/{requestId}")
    public ResponseEntity<Success> acceptOrRejectRequest(@PathVariable Long requestId, @RequestParam String status, Locale locale) {
        Success response = instructorServices.acceptOrRejectRequest(requestId, status.toUpperCase(),locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // get instructor request by id
    @GetMapping("/instructors/requests/{requestId}")
    public ResponseEntity<Success> getInstructorsById(@PathVariable Long requestId,Locale locale) {
        Success response = instructorServices.getRequestInstructorById(requestId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // get accepted instructors
    @GetMapping("/auth/instructors")
    public ResponseEntity<Success> getAcceptedInstructors( Locale locale) {
        Success response = instructorServices.getAcceptedInstructors(locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // get accepted instructors
    @GetMapping("/auth/instructors/{instructorId}")
    public ResponseEntity<Success> getAcceptedInstructorById(@PathVariable Long instructorId, Locale locale) {
        Success response = instructorServices.getAcceptedInstructorById(instructorId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // get instructor courses :
    @GetMapping("/auth/instructors/courses/{instructorId}")
    public ResponseEntity<Success> getInstructorCourse(
            @Validated(SequenceValidation.Ordered.class) @PathVariable Long instructorId, Locale locale) {
        Success response = instructorServices.getInstructorCourse(instructorId , locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // Create
   /* @PostMapping("/instructors/create")
    public ResponseEntity<Success> createInstructor(
            @Validated(SequenceValidation.Ordered.class) @RequestBody InstructorData instructorData,
            Locale locale) {
        Success response = instructorServices.saveInstructor(null, instructorData, locale);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Update
    @PostMapping("/instructors/create/{instructorId}")
    public ResponseEntity<Success> updateInstructor(
            @PathVariable Long instructorId,
            @Validated(SequenceValidation.Ordered.class) @RequestBody InstructorData instructorData,
            Locale locale) {
        Success response = instructorServices.saveInstructor(instructorId, instructorData, locale);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }
*/

    @PostMapping(path = "/instructors/create", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Success<?>> createInstructor(
            @Valid @RequestPart("dto") InstructorData instructorData,
            @RequestPart(value = "photo", required = false) MultipartFile photo,
            Locale locale) {

        Success<?> response = instructorServices.saveInstructor(null, instructorData, photo, locale);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping(path = "/instructors/create/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Success<?>> updateInstructor(
            @PathVariable("id") Long instructorId,
            @Valid @RequestPart("dto") InstructorData instructorData,
            @RequestPart(value = "photo", required = false) MultipartFile photo,
            Locale locale) {

        Success<?> response = instructorServices.saveInstructor(instructorId, instructorData, photo, locale);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/instructors/photo/{instructorId}")
    public ResponseEntity<Success> changePhoto(@PathVariable Long instructorId,
                                               @RequestPart(value = "file", required = false)  MultipartFile  file,
                                               Locale locale) {
        Success response = instructorServices.changePhoto(instructorId,  file, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

}
