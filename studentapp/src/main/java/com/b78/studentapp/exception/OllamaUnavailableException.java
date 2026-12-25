package com.b78.studentapp.exception;

public class OllamaUnavailableException extends RuntimeException {

    public OllamaUnavailableException(Throwable cause) {
        super("Unable to connect to the local Ollama service.", cause);
    }
}
