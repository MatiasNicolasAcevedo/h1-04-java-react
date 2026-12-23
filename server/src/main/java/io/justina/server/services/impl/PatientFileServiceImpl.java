package io.justina.server.services.impl;

import io.justina.server.dtos.request.PatientFileDTO;
import io.justina.server.dtos.request.StudyDetailsDTO;
import io.justina.server.dtos.response.PatientFileResponseDTO;
import io.justina.server.dtos.response.RemovedPatientFileResponseDTO;
import io.justina.server.entities.PatientFile;
import io.justina.server.entities.User;
import io.justina.server.enumerations.FileType;
import io.justina.server.exceptions.PatientFileNotFoundException;
import io.justina.server.exceptions.PatientNotFoundException;
import io.justina.server.exceptions.UnsupportedFileTypeException;
import io.justina.server.exceptions.UserNotFoundException;
import io.justina.server.repositories.PatientFileRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.repositories.UserRepository;
import io.justina.server.services.PatientFileService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PatientFileServiceImpl implements PatientFileService {

    private final PatientFileRepository patientFileRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public PatientFileResponseDTO upload(Long patientId, PatientFileDTO patientFileDTO) {
        checkPatientExists(patientId);
        byte[] content = contentOf(patientFileDTO);
        FileType fileType = FileType.of(content)
                .orElseThrow(() -> new UnsupportedFileTypeException("The file must be a PDF, PNG or JPEG"));

        PatientFile file = patientFileRepository.save(PatientFile.builder()
                .patient(patientRepository.getReferenceById(patientId))
                .name(patientFileDTO.getName().trim())
                .date(patientFileDTO.getDate())
                .type(patientFileDTO.getType())
                .fileType(fileType)
                .content(content)
                .build());
        return new PatientFileResponseDTO(file.getId(), file.getName(), file.getDate(), file.getType(), file.getFileType());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientFileResponseDTO> getByPatientId(Long patientId) {
        checkPatientExists(patientId);
        return patientFileRepository.findSummariesByPatientId(patientId);
    }

    @Override
    @Transactional(readOnly = true)
    public PatientFile getWithContent(Long patientId, Long fileId) {
        return patientFileRepository.findByIdAndPatientIdAndRemovedAtIsNull(fileId, patientId)
                .orElseThrow(PatientFileServiceImpl::fileNotFound);
    }

    @Override
    @Transactional
    public PatientFileResponseDTO update(Long patientId, Long fileId, StudyDetailsDTO studyDetailsDTO) {
        checkFound(patientFileRepository.updateDetails(fileId, patientId,
                studyDetailsDTO.getName().trim(), studyDetailsDTO.getDate(), studyDetailsDTO.getType()));
        return getSummary(patientId, fileId);
    }

    @Override
    @Transactional
    public void remove(Long patientId, Long fileId, Long userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new UserNotFoundException("User not found"));
        String name = user.getFirstName() + " " + user.getLastName();
        checkFound(patientFileRepository.remove(fileId, patientId, Instant.now(), name));
    }

    @Override
    @Transactional(readOnly = true)
    public List<RemovedPatientFileResponseDTO> getRemovedByPatientId(Long patientId) {
        checkPatientExists(patientId);
        return patientFileRepository.findRemovedByPatientId(patientId);
    }

    @Override
    @Transactional
    public PatientFileResponseDTO restore(Long patientId, Long fileId) {
        checkFound(patientFileRepository.restore(fileId, patientId));
        return getSummary(patientId, fileId);
    }

    private PatientFileResponseDTO getSummary(Long patientId, Long fileId) {
        return patientFileRepository.findSummary(fileId, patientId).orElseThrow(PatientFileServiceImpl::fileNotFound);
    }

    private static void checkFound(int files) {
        if (files == 0) {
            throw fileNotFound();
        }
    }

    private static PatientFileNotFoundException fileNotFound() {
        return new PatientFileNotFoundException("File not found");
    }

    private void checkPatientExists(Long patientId) {
        if (!patientRepository.existsById(patientId)) {
            throw new PatientNotFoundException("Patient not found");
        }
    }

    private static byte[] contentOf(PatientFileDTO patientFileDTO) {
        try {
            return patientFileDTO.getFile().getBytes();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

}
