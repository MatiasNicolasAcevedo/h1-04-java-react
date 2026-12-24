package io.justina.server.handler;

import io.justina.server.exceptions.ConflictException;
import io.justina.server.exceptions.DictationException;
import io.justina.server.exceptions.DocumentNumberAlreadyExistsException;
import io.justina.server.exceptions.EmailAlreadyExistsException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.TypeMismatchException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.validation.FieldError;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.multipart.MultipartException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler({UsernameNotFoundException.class, IllegalArgumentException.class})
    public ResponseEntity<Map<String, Object>> handleNotFoundException(Exception ex) {
        HttpStatus status = HttpStatus.NOT_FOUND;
        String message = ex.getMessage();
        return buildResponse(status, message, null);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> handleAccessDeniedException(AccessDeniedException ex) {
        return buildResponse(HttpStatus.FORBIDDEN, "Access denied", null);
    }

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<Map<String, Object>> handleConflict(ConflictException ex) {
        return buildResponse(HttpStatus.CONFLICT, ex.getMessage(), null);
    }

    @ExceptionHandler(DictationException.class)
    public ResponseEntity<Map<String, Object>> handleDictation(DictationException ex) {
        return buildResponse(ex.getStatus(), ex.getMessage(), null);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidBody(MethodArgumentNotValidException ex) {
        logRejection(ex);
        List<Map<String, String>> errors = ex.getFieldErrors().stream()
                .map(error -> Map.of("field", error.getField(), "message", messageOf(error)))
                .toList();
        return buildResponse(HttpStatus.BAD_REQUEST, "Validation failed", errors);
    }

    /** When a value cannot be converted (e.g. a date in a form), the default message repeats what the person sent. */
    private static String messageOf(FieldError error) {
        return error.isBindingFailure() ? "Invalid value." : String.valueOf(error.getDefaultMessage());
    }

    /** Spring's own errors carry their status (404 for an unknown route, 405, 406...); anything else unexpected is a 500. */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(Exception ex) {
        HttpStatusCode status = statusOf(ex);
        if (status.is5xxServerError()) {
            log.error("Unexpected error", ex);
            return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Internal server error", null);
        }
        logRejection(ex);
        HttpStatus rejection = HttpStatus.valueOf(status.value());
        HttpHeaders headers = ex instanceof ErrorResponse error ? error.getHeaders() : HttpHeaders.EMPTY;
        return ResponseEntity.status(rejection)
                .headers(headers)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body(rejection, rejection.getReasonPhrase(), null));
    }

    private static HttpStatusCode statusOf(Exception ex) {
        if (ex instanceof ErrorResponse error) {
            return error.getStatusCode();
        }
        boolean unreadable = ex instanceof HttpMessageNotReadableException
                || ex instanceof TypeMismatchException
                || ex instanceof MultipartException;
        return unreadable ? HttpStatus.BAD_REQUEST : HttpStatus.INTERNAL_SERVER_ERROR;
    }

    /** Only the type: the message repeats what the person sent, which may be a password. */
    private static void logRejection(Exception ex) {
        log.warn("Request rejected: {}", ex.getClass().getSimpleName());
    }

    /** Always JSON, even if the client asks for something else: otherwise Spring could not write the error. */
    private ResponseEntity<Map<String, Object>> buildResponse(HttpStatus status, String message, List<Map<String, String>> errors) {
        return ResponseEntity.status(status).contentType(MediaType.APPLICATION_JSON).body(body(status, message, errors));
    }

    private static Map<String, Object> body(HttpStatus status, String message, List<Map<String, String>> errors) {
        Map<String, Object> response = new HashMap<>();
        response.put("status", status.value());
        response.put("error", status.getReasonPhrase());
        response.put("message", message);
        if (errors != null) {
            response.put("errors", errors);
        }
        return response;
    }

    @ExceptionHandler(EmailAlreadyExistsException.class)
    public ResponseEntity<Map<String, Object>> handleEmailAlreadyExistsException(EmailAlreadyExistsException e) {
        Map<String, Object> response = new HashMap<>();
        response.put("message", e.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(DocumentNumberAlreadyExistsException.class)
    public ResponseEntity<Map<String, Object>> handleDocumentNumberAlreadyExistsException(DocumentNumberAlreadyExistsException e) {
        Map<String, Object> response = new HashMap<>();
        response.put("message", e.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

}

