package io.justina.server.controllers;

import io.justina.server.config.security.UserAccess;
import io.justina.server.dtos.request.*;
import io.justina.server.dtos.response.PatientFileResponseDTO;
import io.justina.server.dtos.response.PatientResponseDTO;
import io.justina.server.entities.PatientFile;
import io.justina.server.exceptions.DocumentNumberAlreadyExistsException;
import io.justina.server.exceptions.EmailAlreadyExistsException;
import io.justina.server.exceptions.PatientFileNotFoundException;
import io.justina.server.exceptions.PatientNotFoundException;
import io.justina.server.exceptions.UnsupportedFileTypeException;
import io.justina.server.services.PatientFileService;
import io.justina.server.services.PatientService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import static io.justina.server.config.security.AccessRules.ADMIN;
import static io.justina.server.config.security.AccessRules.STAFF;

@RestController
@PreAuthorize(ADMIN)
@RequestMapping("v1/api/patients")
@Tag(name = "Patient", description = "Endpoints to manage patients")
public class PatientController {

    private static final Logger logger = LoggerFactory.getLogger(PatientController.class);
    private static final String OR_OWN_PATIENT = " or @userAccess.isPatient(#patientId, authentication)";

    @Autowired
    private PatientService patientService;

    @Autowired
    private PatientFileService patientFileService;

    @Autowired
    private UserAccess userAccess;

    @PostMapping("/create")
    @Operation(summary = "Create a new patient", description = "Creates a new patient in the system")
    public ResponseEntity<Map<String, Object>> createPatient(@Valid @RequestBody PatientRequestDTO patientRequestDTO, BindingResult bindingResult) {
        Map<String, Object> response = new HashMap<>();
        if (bindingResult.hasErrors()) {
            List<String> errors = bindingResult.getAllErrors().stream()
                    .map(objectError -> objectError.getDefaultMessage())
                    .collect(Collectors.toList());
            response.put("message", String.join(", ", errors));
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        try {
            PatientResponseDTO createdPatient = patientService.createPatient(patientRequestDTO);
            response.put("message", "Patient successfully registered");
            response.put("patient", createdPatient);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (EmailAlreadyExistsException e) {
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (DocumentNumberAlreadyExistsException e) {
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (RuntimeException e) {
            logger.warn("The patient could not be created: {}", e.getClass().getSimpleName());
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/getPatientById/{patientId}")
    @PreAuthorize(STAFF + OR_OWN_PATIENT)
    @Operation(summary = "Get patient by ID", description = "Retrieve detailed information about a patient by their ID")
    public ResponseEntity<Map<String, Object>> getPatientById(@PathVariable Long patientId, Authentication authentication) {
        Map<String, Object> response = new HashMap<>();
        try {
            PatientResponseDTO patient = visibleTo(authentication, patientService.getPatientById(patientId));
            response.put("patient", patient);
            return ResponseEntity.ok(response);
        } catch (PatientNotFoundException e) {
            response.put("message", "Patient not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        } catch (Exception e) {
            response.put("message", "Internal server error");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/getAllPatients")
    @PreAuthorize(STAFF)
    @Operation(summary = "Get all patients", description = "Retrieve a list of all patients in the system")
    public ResponseEntity<Map<String, Object>> getAllPatients(Authentication authentication) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<PatientResponseDTO> patients = patientService.getAllPatients().stream()
                    .map(patient -> visibleTo(authentication, patient))
                    .toList();
            response.put("patients", patients);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("message", "Internal server error");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/getPatientFiles/{patientId}")
    @PreAuthorize(STAFF + OR_OWN_PATIENT)
    @Operation(summary = "Get patient files", description = "Retrieve the studies of a patient, the newest first and without their contents")
    public ResponseEntity<Map<String, Object>> getPatientFiles(@PathVariable Long patientId) {
        try {
            return ResponseEntity.ok(Map.of("files", patientFileService.getByPatientId(patientId)));
        } catch (PatientNotFoundException e) {
            return error(HttpStatus.NOT_FOUND, e);
        }
    }

    @GetMapping("/downloadFile/{patientId}/{fileId}")
    @PreAuthorize(STAFF + OR_OWN_PATIENT)
    @Operation(summary = "Download a patient file", description = "Retrieve the content of a study of a patient")
    public ResponseEntity<?> downloadPatientFile(@PathVariable Long patientId, @PathVariable Long fileId) {
        try {
            PatientFile file = patientFileService.getWithContent(patientId, fileId);
            // Always a download: a file from outside must not open as a page of the app
            return ResponseEntity.ok()
                    .contentType(file.getFileType().getMediaType())
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment")
                    .body(file.getContent());
        } catch (PatientFileNotFoundException e) {
            return error(HttpStatus.NOT_FOUND, e);
        }
    }

    @PutMapping("/updatePatient/{patientId}")
    @Operation(summary = "Update a patient", description = "Update information of an existing patient by ID")
    public ResponseEntity<Map<String, Object>> updatePatient(@PathVariable Long patientId, @Valid @RequestBody PatientUpdateDTO patientUpdateDTO) {
        Map<String, Object> response = new HashMap<>();
        try {
            PatientResponseDTO updatedPatient = patientService.updatePatient(patientId, patientUpdateDTO);
            response.put("patient", updatedPatient);
            return ResponseEntity.ok(response);
        } catch (PatientNotFoundException e) {
            response.put("message", "Patient not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        } catch (Exception e) {
            response.put("message", "Internal server error");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping(value = "/uploadFile/{patientId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize(STAFF)
    @Operation(summary = "Upload a file for a patient", description = "Adds a study to a patient: a PDF, PNG or JPEG with its name, date and type")
    public ResponseEntity<Map<String, Object>> uploadPatientFile(@PathVariable Long patientId, @Valid @ModelAttribute PatientFileDTO patientFileDTO) {
        try {
            PatientFileResponseDTO file = patientFileService.upload(patientId, patientFileDTO);
            return ResponseEntity.ok(Map.of("message", "File uploaded successfully", "file", file));
        } catch (PatientNotFoundException e) {
            return error(HttpStatus.NOT_FOUND, e);
        } catch (UnsupportedFileTypeException e) {
            return error(HttpStatus.UNSUPPORTED_MEDIA_TYPE, e);
        }
    }

    @PutMapping("/updateFile/{patientId}/{fileId}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Correct a patient file", description = "Changes the name, date and type of a study of a patient")
    public ResponseEntity<Map<String, Object>> updatePatientFile(@PathVariable Long patientId, @PathVariable Long fileId, @Valid @RequestBody StudyDetailsDTO studyDetailsDTO) {
        try {
            return ResponseEntity.ok(Map.of("file", patientFileService.update(patientId, fileId, studyDetailsDTO)));
        } catch (PatientFileNotFoundException e) {
            return error(HttpStatus.NOT_FOUND, e);
        }
    }

    @DeleteMapping("/removeFile/{patientId}/{fileId}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Remove a patient file", description = "Takes a study out of the record of a patient. It is kept, and can be restored")
    public ResponseEntity<Map<String, Object>> removePatientFile(@PathVariable Long patientId, @PathVariable Long fileId, Authentication authentication) {
        try {
            patientFileService.remove(patientId, fileId, UserAccess.userId(authentication));
            return ResponseEntity.ok(Map.of("message", "File removed successfully"));
        } catch (PatientFileNotFoundException e) {
            return error(HttpStatus.NOT_FOUND, e);
        }
    }

    @GetMapping("/getRemovedFiles/{patientId}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Get removed patient files", description = "Retrieve the studies taken out of the record of a patient, with who did it and when")
    public ResponseEntity<Map<String, Object>> getRemovedPatientFiles(@PathVariable Long patientId) {
        try {
            return ResponseEntity.ok(Map.of("files", patientFileService.getRemovedByPatientId(patientId)));
        } catch (PatientNotFoundException e) {
            return error(HttpStatus.NOT_FOUND, e);
        }
    }

    @PutMapping("/restoreFile/{patientId}/{fileId}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Restore a patient file", description = "Puts a removed study back in the record of a patient")
    public ResponseEntity<Map<String, Object>> restorePatientFile(@PathVariable Long patientId, @PathVariable Long fileId) {
        try {
            return ResponseEntity.ok(Map.of("file", patientFileService.restore(patientId, fileId)));
        } catch (PatientFileNotFoundException e) {
            return error(HttpStatus.NOT_FOUND, e);
        }
    }

    @PutMapping("/addMedicalHistory/{patientId}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Add medical history entry", description = "Add a new entry to the medical history of an existing patient by ID")
    public ResponseEntity<Map<String, Object>> addMedicalHistory(@PathVariable Long patientId, @Valid @RequestBody AddMedicalHistoryDTO addMedicalHistoryDTO, Authentication authentication) {
        Map<String, Object> response = new HashMap<>();
        try {
            PatientResponseDTO updatedPatient = visibleTo(authentication, patientService.addMedicalHistory(patientId, addMedicalHistoryDTO));
            response.put("patient", updatedPatient);
            return ResponseEntity.ok(response);
        } catch (PatientNotFoundException e) {
            response.put("message", "Patient not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        } catch (Exception e) {
            response.put("message", "Internal server error");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/updateMedicalHistory/{patientId}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Update medical history", description = "Update medical history of an existing patient by ID")
    public ResponseEntity<Map<String, Object>> updateMedicalHistory(@PathVariable Long patientId, @Valid @RequestBody MedicalHistoryUpdateDTO medicalHistoryUpdateDTO, Authentication authentication) {
        Map<String, Object> response = new HashMap<>();
        try {
            PatientResponseDTO updatedPatient = visibleTo(authentication, patientService.updateMedicalHistory(patientId, medicalHistoryUpdateDTO));
            response.put("patient", updatedPatient);
            return ResponseEntity.ok(response);
        } catch (PatientNotFoundException e) {
            response.put("message", "Patient not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        } catch (Exception e) {
            response.put("message", "Internal server error");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/addPathology/{patientId}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Add a pathology", description = "Add a new pathology to the existing list of pathologies for a patient by ID")
    public ResponseEntity<Map<String, Object>> addPathology(@PathVariable Long patientId, @Valid @RequestBody AddPathologyDTO addPathologyDTO, Authentication authentication) {
        Map<String, Object> response = new HashMap<>();
        try {
            PatientResponseDTO updatedPatient = visibleTo(authentication, patientService.addPathology(patientId, addPathologyDTO));
            response.put("patient", updatedPatient);
            return ResponseEntity.ok(response);
        } catch (PatientNotFoundException e) {
            response.put("message", "Patient not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        } catch (Exception e) {
            response.put("message", "Internal server error");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/updatePathologies/{patientId}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Update pathologies", description = "Update pathologies of an existing patient by ID")
    public ResponseEntity<Map<String, Object>> updatePathologies(@PathVariable Long patientId, @Valid @RequestBody PathologiesUpdateDTO pathologiesUpdateDTO, Authentication authentication) {
        Map<String, Object> response = new HashMap<>();
        try {
            PatientResponseDTO updatedPatient = visibleTo(authentication, patientService.updatePathologies(patientId, pathologiesUpdateDTO));
            response.put("patient", updatedPatient);
            return ResponseEntity.ok(response);
        } catch (PatientNotFoundException e) {
            response.put("message", "Patient not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        } catch (Exception e) {
            response.put("message", "Internal server error");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @DeleteMapping("/deactivatePatient/{patientId}")
    @Operation(summary = "Deactivate a patient", description = "Deactivate a patient from the system by ID")
    public ResponseEntity<Map<String, Object>> deactivatePatient(@PathVariable Long patientId) {
        Map<String, Object> response = new HashMap<>();
        try {
            patientService.deactivatePatient(patientId);
            response.put("message", "Patient deactivated successfully");
            return ResponseEntity.ok(response);
        } catch (PatientNotFoundException e) {
            response.put("message", "Patient not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        } catch (Exception e) {
            response.put("message", "Internal server error");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    private static ResponseEntity<Map<String, Object>> error(HttpStatus status, RuntimeException e) {
        return ResponseEntity.status(status).contentType(MediaType.APPLICATION_JSON).body(Map.of("message", e.getMessage()));
    }

    /** A doctor sees what their own appointments with the patient are about, but not those with other doctors. */
    private PatientResponseDTO visibleTo(Authentication authentication, PatientResponseDTO patient) {
        return userAccess.isDoctor(authentication) ? patient.forDoctor(UserAccess.userId(authentication)) : patient;
    }

}
