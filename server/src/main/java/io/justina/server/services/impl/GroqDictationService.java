package io.justina.server.services.impl;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.justina.server.exceptions.DictationException;
import io.justina.server.services.DictationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Turns speech into text with Groq (https://console.groq.com/docs/speech-to-text).
 * The audio and its text are medical data: they are never stored nor logged, not even when something fails.
 */
@Slf4j
@Service
public class GroqDictationService implements DictationService {

    /** What the browsers record. Groq tells the format by the extension of the file. */
    private static final Map<String, String> EXTENSIONS = Map.of(
            "audio/webm", "webm", "audio/ogg", "ogg", "audio/mp4", "mp4", "audio/mpeg", "mp3", "audio/wav", "wav");

    private final String apiKey;
    private final String model;
    private final RestClient groq;

    public GroqDictationService(@Value("${app.dictation.api-key}") String apiKey,
                                @Value("${app.dictation.model}") String model,
                                @Value("${app.dictation.url}") String url) {
        this.apiKey = usable(apiKey.trim());
        this.model = model;
        HttpClient httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(45));
        this.groq = RestClient.builder().baseUrl(url).requestFactory(requestFactory).build();
    }

    /** A key pasted with a quote or a hidden character cannot be sent, and the error of the HTTP client repeats it. */
    private static String usable(String key) {
        if (key.chars().allMatch(character -> character > ' ' && character < 127)) {
            return key;
        }
        log.error("Dictation is off: GROQ_API_KEY has characters that a key cannot have. Copy it again");
        return "";
    }

    @Override
    public boolean isEnabled() {
        return !apiKey.isEmpty();
    }

    @Override
    public String transcribe(MultipartFile audio) {
        if (!isEnabled()) {
            throw new DictationException(HttpStatus.SERVICE_UNAVAILABLE, "Dictation is not configured");
        }
        if (audio.isEmpty()) {
            throw new DictationException(HttpStatus.BAD_REQUEST, "The recording is empty");
        }
        try {
            Transcription transcription = groq.post()
                    .headers(headers -> headers.setBearerAuth(apiKey))
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(formWith(audio))
                    .retrieve()
                    .body(Transcription.class);
            return textOf(transcription);
        } catch (RestClientResponseException e) {
            // Only the status: the body may repeat what was said
            log.error("Groq answered {} to a dictation", e.getStatusCode().value());
            if (e.getStatusCode().value() == HttpStatus.TOO_MANY_REQUESTS.value()) {
                throw new DictationException(HttpStatus.TOO_MANY_REQUESTS, "Too many dictations, try again in a minute");
            }
            throw new DictationException(HttpStatus.BAD_GATEWAY, "The dictation service rejected the recording");
        } catch (RestClientException e) {
            log.error("Groq did not answer a dictation: {}", e.getMostSpecificCause().getClass().getSimpleName());
            throw new DictationException(HttpStatus.BAD_GATEWAY, "The dictation service did not answer");
        }
    }

    private MultiValueMap<String, Object> formWith(MultipartFile audio) {
        String type = typeOf(audio);
        ByteArrayResource recording = new ByteArrayResource(bytesOf(audio)) {
            @Override
            public String getFilename() {
                return "dictation." + EXTENSIONS.get(type);
            }
        };
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(type)); // From the name alone, it would say video
        MultiValueMap<String, Object> form = new LinkedMultiValueMap<>();
        form.add("file", new HttpEntity<>(recording, headers));
        form.add("model", model);
        form.add("language", "es");
        form.add("temperature", "0");
        form.add("response_format", "verbose_json");
        return form;
    }

    /** The browser sends the type with its codec, as in audio/webm;codecs=opus. */
    private static String typeOf(MultipartFile audio) {
        String type = audio.getContentType() == null ? "" : audio.getContentType().split(";")[0].trim().toLowerCase();
        if (!EXTENSIONS.containsKey(type)) {
            throw new DictationException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Unsupported type of audio");
        }
        return type;
    }

    private static byte[] bytesOf(MultipartFile audio) {
        try {
            return audio.getBytes();
        } catch (IOException e) {
            throw new DictationException(HttpStatus.BAD_REQUEST, "The recording could not be read");
        }
    }

    private static String textOf(Transcription transcription) {
        if (transcription == null) {
            throw new DictationException(HttpStatus.BAD_GATEWAY, "The dictation service sent an empty answer");
        }
        if (transcription.segments() == null) {
            return transcription.text() == null ? "" : transcription.text().trim();
        }
        return transcription.segments().stream()
                .filter(Segment::isSpeech)
                .map(segment -> segment.text().trim())
                .collect(Collectors.joining(" "))
                .trim();
    }

    private record Transcription(String text, List<Segment> segments) {
    }

    private record Segment(String text, @JsonProperty("no_speech_prob") double noSpeechProbability,
                           @JsonProperty("avg_logprob") double confidence) {

        /** In a silence, Whisper may invent a sentence. These are the thresholds it uses itself to detect one. */
        private boolean isSpeech() {
            return text != null && !(noSpeechProbability > 0.6 && confidence < -1);
        }
    }

}
