package com.b78.studentapp.exception;

public class InvalidAIChatRequestException extends RuntimeException {

    public InvalidAIChatRequestException(String message) {
        super(message);
    }
}
