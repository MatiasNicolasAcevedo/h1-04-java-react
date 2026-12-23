package io.justina.server.controllers;

import io.justina.server.dtos.request.MedicalPrescriptionRequestDTO;
import io.justina.server.dtos.response.MedicalPrescriptionResponseDTO;
import io.justina.server.exceptions.ResourceNotFoundException;
import io.justina.server.services.MedicalPrescriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

import static io.justina.server.config.security.AccessRules.ADMIN;
import static io.justina.server.config.security.AccessRules.STAFF;

@RestController
@PreAuthorize(ADMIN)
@RequestMapping("v1/api/medical-prescriptions")
@Tag(name = "Medical Prescription", description = "Endpoints to manage medical prescriptions")
public class MedicalPrescriptionController {

    @Autowired
    private MedicalPrescriptionService medicalPrescriptionService;

    @PostMapping("/createMedicalPrescription")
    @PreAuthorize(STAFF)
    @Operation(summary = "Create a medical prescription", description = "Create a new medical prescription in the system")
    public ResponseEntity<MedicalPrescriptionResponseDTO> createMedicalPrescription(@Valid @RequestBody MedicalPrescriptionRequestDTO medicalPrescriptionRequestDTO) {
        try {
            MedicalPrescriptionResponseDTO newMedicalPrescriptionResponse = medicalPrescriptionService.createMedicalPrescription(medicalPrescriptionRequestDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(newMedicalPrescriptionResponse);
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/getMedicalPrescriptionById/{medicalPrescriptionId}")
    @PreAuthorize(STAFF + " or @userAccess.isPatientOfPrescription(#medicalPrescriptionId, authentication)")
    @Operation(summary = "Get medical prescription by ID", description = "Retrieve detailed information about a medical prescription by its ID")
    public ResponseEntity<MedicalPrescriptionResponseDTO> getMedicalPrescriptionById(@PathVariable Long medicalPrescriptionId) {
        try {
            MedicalPrescriptionResponseDTO medicalPrescriptionResponse = medicalPrescriptionService.getMedicalPrescriptionId(medicalPrescriptionId);
            return ResponseEntity.ok(medicalPrescriptionResponse);
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/getAllMedicalPrescriptions")
    @PreAuthorize(STAFF)
    @Operation(summary = "Get all medical prescriptions", description = "Retrieve a list of all medical prescriptions in the system")
    public ResponseEntity<List<MedicalPrescriptionResponseDTO>> getAllMedicalPrescriptions() {
        try {
            List<MedicalPrescriptionResponseDTO> medicalPrescriptionsResponse = medicalPrescriptionService.getAllMedicalPrescriptions();
            return ResponseEntity.ok(medicalPrescriptionsResponse);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @PutMapping("/updateMedicalPrescription/{medicalPrescriptionId}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Update a medical prescription", description = "Update information of an existing medical prescription by ID")
    public ResponseEntity<MedicalPrescriptionResponseDTO> updateMedicalPrescription(@PathVariable Long medicalPrescriptionId, @Valid @RequestBody MedicalPrescriptionRequestDTO medicalPrescriptionRequestDTO) {
        try {
            MedicalPrescriptionResponseDTO updatedMedicalPrescriptionResponse = medicalPrescriptionService.updateMedicalPrescription(medicalPrescriptionId, medicalPrescriptionRequestDTO);
            return ResponseEntity.ok(updatedMedicalPrescriptionResponse);
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @DeleteMapping("/deactivateMedicalPrescription/{medicalPrescriptionId}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Deactivate a medical prescription", description = "Deactivate a medical prescription from the system by ID")
    public ResponseEntity<String> deactivateMedicalPrescription(@PathVariable Long medicalPrescriptionId) {
        try {
            medicalPrescriptionService.deactivateMedicalPrescription(medicalPrescriptionId);
            return ResponseEntity.ok("Medical prescription deactivate successfully");
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Medical prescription not found");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("An unexpected error occurred");
        }
    }

}
