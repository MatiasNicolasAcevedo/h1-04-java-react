package io.justina.server.dtos.request;

import io.justina.server.enumerations.StudyType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PatientFileDTO {

    @NotNull(message = "File is required.")
    private MultipartFile file;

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
