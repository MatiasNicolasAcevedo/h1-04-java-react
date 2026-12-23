package io.justina.server.enumerations;

import org.springframework.http.MediaType;

import java.util.Arrays;
import java.util.Optional;

/** The files a patient record accepts, recognized by their first bytes: the name and type sent with a file can say anything. */
public enum FileType {

    PDF(MediaType.APPLICATION_PDF, '%', 'P', 'D', 'F', '-'),
    PNG(MediaType.IMAGE_PNG, 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n'),
    JPEG(MediaType.IMAGE_JPEG, 0xFF, 0xD8, 0xFF);

    private final MediaType mediaType;
    private final byte[] start;

    FileType(MediaType mediaType, int... start) {
        this.mediaType = mediaType;
        this.start = new byte[start.length];
        for (int i = 0; i < start.length; i++) {
            this.start[i] = (byte) start[i];
        }
    }

    public MediaType getMediaType() {
        return mediaType;
    }

    public static Optional<FileType> of(byte[] content) {
        return Arrays.stream(values()).filter(type -> type.matches(content)).findFirst();
    }

    private boolean matches(byte[] content) {
        return content.length > start.length
                && Arrays.equals(content, 0, start.length, start, 0, start.length);
    }

}
