package io.justina.server.services;

import org.springframework.web.multipart.MultipartFile;

public interface DictationService {

    /** Without a key, dictation through this server is off. */
    boolean isEnabled();

    /** The text of the recording, empty if nobody spoke. The audio is not stored. */
    String transcribe(MultipartFile audio);

}
