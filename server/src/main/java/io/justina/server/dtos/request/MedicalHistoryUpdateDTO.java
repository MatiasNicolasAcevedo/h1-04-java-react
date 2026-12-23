package io.justina.server.dtos.request;

import jakarta.validation.constraints.Size;
import lombok.*;
import java.util.List;

@Getter
@Setter
@ToString
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MedicalHistoryUpdateDTO {

    private List<@Size(max = 5000, message = "Each medical history entry must not exceed 5000 characters.") String> medicalHistory;

}
