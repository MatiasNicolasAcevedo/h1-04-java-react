package io.justina.server.repositories;

import io.justina.server.dtos.response.PatientFileResponseDTO;
import io.justina.server.entities.PatientFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientFileRepository extends JpaRepository<PatientFile, Long> {

    /** The newest study first. It does not read the contents, which can be large. */
    @Query("""
            SELECT new io.justina.server.dtos.response.PatientFileResponseDTO(f.id, f.name, f.date, f.type, f.fileType)
            FROM PatientFile f WHERE f.patient.id = :patientId ORDER BY f.date DESC, f.id DESC""")
    List<PatientFileResponseDTO> findSummariesByPatientId(Long patientId);

    /** Both ids: access is granted for the patient, so a file of someone else must not be found. */
    Optional<PatientFile> findByIdAndPatientId(Long id, Long patientId);

}
