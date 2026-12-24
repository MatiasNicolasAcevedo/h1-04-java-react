package io.justina.server.exceptions;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/** The audio could not be turned into text. The status tells the client if trying again makes sense. */
@Getter
public class DictationException extends RuntimeException {

    private final HttpStatus status;

    public DictationException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

}
