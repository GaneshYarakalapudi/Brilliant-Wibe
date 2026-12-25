package com.b78.studentapp.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.b78.studentapp.dto.AIChatErrorResponse;
import com.b78.studentapp.exception.InvalidAIChatRequestException;
import com.b78.studentapp.exception.OllamaProviderException;
import com.b78.studentapp.exception.OllamaUnavailableException;

@RestControllerAdvice(assignableTypes = AIChatController.class)
public class AIChatExceptionHandler {

    private static final Logger logger = LoggerFactory.getLogger(AIChatExceptionHandler.class);

    @ExceptionHandler(InvalidAIChatRequestException.class)
    public ResponseEntity<AIChatErrorResponse> handleInvalidChatRequest(
            InvalidAIChatRequestException exception) {
        return ResponseEntity.badRequest().body(new AIChatErrorResponse(exception.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<AIChatErrorResponse> handleValidation(MethodArgumentNotValidException exception) {
        String message = exception.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getDefaultMessage())
                .findFirst()
                .orElse("The chat request is invalid.");
        return ResponseEntity.badRequest().body(new AIChatErrorResponse(message));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<AIChatErrorResponse> handleUnreadableRequest() {
        return ResponseEntity.badRequest()
                .body(new AIChatErrorResponse("The chat request body is invalid."));
    }

    @ExceptionHandler(OllamaUnavailableException.class)
    public ResponseEntity<AIChatErrorResponse> handleOllamaUnavailable(OllamaUnavailableException exception) {
        logger.warn("The local Ollama service is unavailable.", exception);
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(new AIChatErrorResponse(
                        "Could not connect to Ollama. Check that Ollama is running and try again."));
    }

    @ExceptionHandler(OllamaProviderException.class)
    public ResponseEntity<AIChatErrorResponse> handleOllamaFailure(OllamaProviderException exception) {
        logger.warn("Ollama failed to generate a chat response.", exception);
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(new AIChatErrorResponse(
                        "Ollama could not generate an answer. Check that the configured model is available."));
    }
}
