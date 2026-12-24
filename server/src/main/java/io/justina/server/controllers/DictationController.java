package io.justina.server.controllers;

import io.justina.server.services.DictationService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

import static io.justina.server.config.security.AccessRules.DOCTOR;

/** Dictation of the notes of a consultation. Only doctors write them. */
@RestController
@PreAuthorize(DOCTOR)
@RequestMapping("v1/api/dictation")
public class DictationController {

    private final DictationService dictationService;

    public DictationController(DictationService dictationService) {
        this.dictationService = dictationService;
    }

    @GetMapping("/getStatus")
    public ResponseEntity<Map<String, Object>> getStatus() {
        return ResponseEntity.ok(Map.of("enabled", dictationService.isEnabled()));
    }

    @PostMapping(value = "/transcribe", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> transcribe(@RequestParam("audio") MultipartFile audio) {
        return ResponseEntity.ok(Map.of("message", "Audio transcribed", "text", dictationService.transcribe(audio)));
    }

}
