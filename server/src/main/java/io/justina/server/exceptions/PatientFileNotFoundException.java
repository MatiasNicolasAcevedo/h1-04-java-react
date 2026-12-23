package io.justina.server.exceptions;

public class PatientFileNotFoundException extends RuntimeException {

    public PatientFileNotFoundException(String message) {
        super(message);
    }

}
