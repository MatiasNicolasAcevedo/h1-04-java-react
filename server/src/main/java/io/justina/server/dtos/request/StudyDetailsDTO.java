package io.justina.server.dtos.request;

import io.justina.server.enumerations.StudyType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

/** What a doctor says about a study, when it is uploaded and when it is corrected. */
@Getter
@Setter
@NoArgsConstructor
public class StudyDetailsDTO {

    @NotBlank(message = "Name is required.")
    @Size(max = 100, message = "Name must not exceed 100 characters.")
    @Pattern(regexp = "\\P{Cntrl}*", message = "Name must not contain control characters.")
    private String name;

    @NotNull(message = "Date is required.")
    @PastOrPresent(message = "Date must not be in the future.")
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate date;

    @NotNull(message = "Type is required.")
    private StudyType type;

}
