package io.justina.server.dtos.request;

import jakarta.validation.constraints.NotNull;
import lombok.*;
import org.springframework.web.multipart.MultipartFile;

@Getter
@Setter
@NoArgsConstructor
public class PatientFileDTO extends StudyDetailsDTO {

    @NotNull(message = "File is required.")
    private MultipartFile file;

}
