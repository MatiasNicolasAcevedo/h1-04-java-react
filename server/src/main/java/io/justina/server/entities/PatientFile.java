package io.justina.server.entities;

import io.justina.server.enumerations.FileType;
import io.justina.server.enumerations.StudyType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.Instant;
import java.time.LocalDate;

/** A study in the record of a patient. Patient has no list of them, so that reading a patient never loads the contents. */
@Builder
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "patient_files")
public class PatientFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "patient_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Patient patient;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "study_date", nullable = false)
    private LocalDate date;

    @Enumerated(EnumType.STRING)
    @Column(name = "study_type", nullable = false)
    private StudyType type;

    @Enumerated(EnumType.STRING)
    @Column(name = "file_type", nullable = false)
    private FileType fileType;

    @Column(nullable = false, columnDefinition = "BYTEA")
    private byte[] content;

    /** Set when the study was taken out of the record. It is kept, so that it can be restored. */
    @Column(name = "removed_at")
    private Instant removedAt;

    /** The name, and not the user: it must outlive their account. */
    @Column(name = "removed_by", length = 511)
    private String removedBy;

}
