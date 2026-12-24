package io.justina.server.dictation;

import com.sun.net.httpserver.HttpServer;
import io.justina.server.controllers.DictationController;
import io.justina.server.handler.GlobalExceptionHandler;
import io.justina.server.services.impl.GroqDictationService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The endpoint against a local server that answers like Groq. Who may call it: AuthorizationMatrixIT. */
@ExtendWith(OutputCaptureExtension.class)
class DictationTest {

    private static final String KEY = "test-key";
    private static final String WEBM = "audio/webm;codecs=opus";

    private HttpServer groq;
    private int groqStatus = 200;
    private String groqAnswer = "{\"text\": \"Presión normal\"}";
    private String receivedKey;
    private String receivedForm;

    @BeforeEach
    void startGroq() throws IOException {
        groq = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        groq.createContext("/", exchange -> {
            receivedKey = exchange.getRequestHeaders().getFirst("Authorization");
            receivedForm = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            byte[] answer = groqAnswer.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(groqStatus, answer.length);
            exchange.getResponseBody().write(answer);
            exchange.close();
        });
        groq.start();
    }

    @AfterEach
    void stopGroq() {
        groq.stop(0);
    }

    @Test
    void transcribe_returnsTheText_andSendsGroqTheRecordingInSpanish() throws Exception {
        transcribe(KEY, WEBM, "recorded voice")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.text").value("Presión normal"));

        assertThat(receivedKey).isEqualTo("Bearer test-key");
        assertThat(receivedForm).contains("recorded voice", "filename=\"dictation.webm\"", "Content-Type: audio/webm", "whisper-large-v3");
        assertThat(receivedForm).containsPattern("(?s)name=\"language\".{0,120}\\r\\n\\r\\nes\\r\\n");
    }

    @Test
    void transcribe_leavesOutWhatWhisperInventsInASilence() throws Exception {
        groqAnswer = """
                {"text": "Presión normal. Gracias por ver.", "duration": 9.5, "segments": [
                  {"id": 0, "text": " Presión normal.", "no_speech_prob": 0.01, "avg_logprob": -0.2},
                  {"id": 1, "text": " Gracias por ver.", "no_speech_prob": 0.9, "avg_logprob": -1.4}]}
                """;

        transcribe(KEY, WEBM, "voice").andExpect(status().isOk()).andExpect(jsonPath("$.text").value("Presión normal."));
    }

    /** Never 401: the client would close the session of the doctor. */
    @ParameterizedTest
    @CsvSource({"401, 502", "429, 429", "500, 502"})
    void transcribe_saysThatItFailed_withoutLoggingTheAnswer(int answered, int expected, CapturedOutput log) throws Exception {
        groqStatus = answered;
        groqAnswer = "{\"error\": \"Private words\"}";

        String response = transcribe(KEY, WEBM, "voice").andExpect(status().is(expected))
                .andReturn().getResponse().getContentAsString();

        assertThat(response).doesNotContain("Private words");
        assertThat(log.getAll()).contains("Groq answered " + answered).doesNotContain("Private words", KEY);
    }

    @Test
    void transcribe_returns502_whenGroqDoesNotAnswer() throws Exception {
        groq.stop(0);

        transcribe(KEY, WEBM, "voice").andExpect(status().isBadGateway());
    }

    @Test
    void transcribe_rejectsWhatIsNotARecording_withoutCallingGroq() throws Exception {
        transcribe(KEY, WEBM, "").andExpect(status().isBadRequest());
        transcribe(KEY, "application/pdf", "study").andExpect(status().isUnsupportedMediaType());
        transcribe(KEY, null, "unknown").andExpect(status().isUnsupportedMediaType());

        assertThat(receivedForm).isNull();
    }

    @Test
    void withoutKey_isOff_andNothingIsSent() throws Exception {
        api(" ").perform(get("/v1/api/dictation/getStatus")).andExpect(jsonPath("$.enabled").value(false));
        transcribe(" ", WEBM, "voice").andExpect(status().isServiceUnavailable());

        assertThat(receivedForm).isNull();
    }

    /** The HTTP client rejects these keys with an error that contains them. */
    @ParameterizedTest
    @ValueSource(strings = {"\u201Cgsk_secret\u201D", "\u200Bgsk_secret", "gsk_\nsecret"})
    void withABadlyPastedKey_isOff_andNeverShowsIt(String key, CapturedOutput log) throws Exception {
        String response = transcribe(key, WEBM, "voice").andExpect(status().isServiceUnavailable())
                .andReturn().getResponse().getContentAsString();

        assertThat(response).doesNotContain("secret");
        assertThat(log.getAll()).contains("GROQ_API_KEY has characters").doesNotContain("secret");
    }

    @Test
    void withKey_isOn() throws Exception {
        api(KEY).perform(get("/v1/api/dictation/getStatus")).andExpect(jsonPath("$.enabled").value(true));
    }

    private MockMvc api(String key) {
        String url = "http://localhost:" + groq.getAddress().getPort() + "/";
        return MockMvcBuilders.standaloneSetup(new DictationController(new GroqDictationService(key, "whisper-large-v3", url)))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    private ResultActions transcribe(String key, String type, String content) throws Exception {
        MockMultipartFile audio = new MockMultipartFile("audio", "audio", type, content.getBytes(StandardCharsets.UTF_8));
        return api(key).perform(multipart("/v1/api/dictation/transcribe").file(audio));
    }

}
