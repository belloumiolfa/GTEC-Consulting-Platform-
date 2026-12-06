package GETEC.example.GTEC.Services;

import GETEC.example.GTEC.DTOs.Course.CourseDetails;
import GETEC.example.GTEC.DTOs.Course.Responcecs.MediaResponse;
import GETEC.example.GTEC.DTOs.Instructor.Requests.InstructorData;
import GETEC.example.GTEC.DTOs.Instructor.Requests.InstructorRequest;
import GETEC.example.GTEC.DTOs.Instructor.Responses.InstructorResponse;
import GETEC.example.GTEC.DTOs.Instructor.Responses.RequestResponse;
import GETEC.example.GTEC.DTOs.Success;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Locale;

public interface InstructorServices {
     Success<RequestResponse> createByRequest(InstructorRequest instructorRequest, Locale locale);

     Success<List<RequestResponse>> getRequests(Locale locale);

     Success<RequestResponse> acceptOrRejectRequest(Long requestId, String newStatus, Locale locale);

     Success<List<InstructorResponse>> getAcceptedInstructors(Locale locale);

     Success<InstructorResponse> getAcceptedInstructorById(Long instructorId, Locale locale);

     Success<InstructorResponse> saveInstructor(Long instructorId, InstructorData instructorData, MultipartFile photo, Locale locale);

     Success<List<CourseDetails>> getInstructorCourse(Long instructorId, Locale locale);

     Success<MediaResponse> changePhoto(Long instructorId, MultipartFile file, Locale locale);

     Success getRequestInstructorById(Long requestId, Locale locale);
}
