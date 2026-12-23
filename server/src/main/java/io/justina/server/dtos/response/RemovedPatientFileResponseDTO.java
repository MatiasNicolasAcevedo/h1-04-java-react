package io.justina.server.dtos.response;

import io.justina.server.enumerations.FileType;
import io.justina.server.enumerations.StudyType;

import java.time.Instant;
import java.time.LocalDate;

/** A study taken out of the record, with who did it and when. */
public record RemovedPatientFileResponseDTO(Long id, String name, LocalDate date, StudyType type, FileType fileType,
                                            Instant removedAt, String removedBy) {
}
