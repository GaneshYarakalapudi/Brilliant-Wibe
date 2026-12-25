package com.b78.studentapp.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AIChatRequest(
        @NotBlank(message = "Question cannot be empty.")
        @Size(max = 2000, message = "Question must be 2000 characters or fewer.")
        String question,
        @Size(max = 40, message = "Conversation history cannot exceed 40 messages.")
        List<@Valid Message> history) {

    public record Message(
            @NotBlank(message = "Message role cannot be empty.")
            @Pattern(regexp = "user|assistant", message = "Message role must be user or assistant.")
            String role,
            @NotBlank(message = "Message content cannot be empty.")
            @Size(max = 4000, message = "Message content must be 4000 characters or fewer.")
            String content) {
    }
}
