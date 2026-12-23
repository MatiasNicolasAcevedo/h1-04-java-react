package io.justina.server.repositories;

import io.justina.server.dtos.response.PatientFileResponseDTO;
import io.justina.server.dtos.response.RemovedPatientFileResponseDTO;
import io.justina.server.entities.PatientFile;
import io.justina.server.enumerations.StudyType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Every search takes both ids: access is granted for the patient, so a file of someone else must not be found.
 * Lists and changes are queries because the entity would bring the content, which can be large. A change returns how
 * many files it found: 0 or 1.
 */
@Repository
public interface PatientFileRepository extends JpaRepository<PatientFile, Long> {

    String SUMMARY = "SELECT new io.justina.server.dtos.response.PatientFileResponseDTO(f.id, f.name, f.date, f.type, f.fileType) "
            + "FROM PatientFile f WHERE f.patient.id = :patientId AND f.removedAt IS NULL";

    /** The newest study first. */
    @Query(SUMMARY + " ORDER BY f.date DESC, f.id DESC")
    List<PatientFileResponseDTO> findSummariesByPatientId(Long patientId);

    @Query(SUMMARY + " AND f.id = :id")
    Optional<PatientFileResponseDTO> findSummary(Long id, Long patientId);

    /** The last one removed first. */
    @Query("""
            SELECT new io.justina.server.dtos.response.RemovedPatientFileResponseDTO(
                f.id, f.name, f.date, f.type, f.fileType, f.removedAt, f.removedBy)
            FROM PatientFile f WHERE f.patient.id = :patientId AND f.removedAt IS NOT NULL ORDER BY f.removedAt DESC, f.id DESC""")
    List<RemovedPatientFileResponseDTO> findRemovedByPatientId(Long patientId);

    Optional<PatientFile> findByIdAndPatientIdAndRemovedAtIsNull(Long id, Long patientId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            UPDATE PatientFile f SET f.name = :name, f.date = :date, f.type = :type
            WHERE f.id = :id AND f.patient.id = :patientId AND f.removedAt IS NULL""")
    int updateDetails(Long id, Long patientId, String name, LocalDate date, StudyType type);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            UPDATE PatientFile f SET f.removedAt = :removedAt, f.removedBy = :removedBy
            WHERE f.id = :id AND f.patient.id = :patientId AND f.removedAt IS NULL""")
    int remove(Long id, Long patientId, Instant removedAt, String removedBy);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            UPDATE PatientFile f SET f.removedAt = NULL, f.removedBy = NULL
            WHERE f.id = :id AND f.patient.id = :patientId AND f.removedAt IS NOT NULL""")
    int restore(Long id, Long patientId);

}
