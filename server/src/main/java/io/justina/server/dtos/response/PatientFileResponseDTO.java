package io.justina.server.dtos.response;

import io.justina.server.enumerations.FileType;
import io.justina.server.enumerations.StudyType;

import java.time.LocalDate;

/** What a list of studies shows. The content is downloaded separately. */
public record PatientFileResponseDTO(Long id, String name, LocalDate date, StudyType type, FileType fileType) {
}
