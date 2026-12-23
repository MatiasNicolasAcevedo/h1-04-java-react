package io.justina.server.services;

import io.justina.server.dtos.request.PatientFileDTO;
import io.justina.server.dtos.request.StudyDetailsDTO;
import io.justina.server.dtos.response.PatientFileResponseDTO;
import io.justina.server.dtos.response.RemovedPatientFileResponseDTO;
import io.justina.server.entities.PatientFile;

import java.util.List;

public interface PatientFileService {

    PatientFileResponseDTO upload(Long patientId, PatientFileDTO patientFileDTO);
    List<PatientFileResponseDTO> getByPatientId(Long patientId);
    PatientFile getWithContent(Long patientId, Long fileId);
    PatientFileResponseDTO update(Long patientId, Long fileId, StudyDetailsDTO studyDetailsDTO);
    void remove(Long patientId, Long fileId, Long userId);
    List<RemovedPatientFileResponseDTO> getRemovedByPatientId(Long patientId);
    PatientFileResponseDTO restore(Long patientId, Long fileId);

}
