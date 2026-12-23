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
public class PathologiesUpdateDTO {

    private List<@Size(max = 5000, message = "Each pathology must not exceed 5000 characters.") String> pathologies;

}
