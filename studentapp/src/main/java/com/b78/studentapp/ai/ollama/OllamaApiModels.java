package com.b78.studentapp.ai.ollama;

import java.util.List;

public final class OllamaApiModels {

    private OllamaApiModels() {
    }

    public record Message(String role, String content) {
    }

    public record ChatRequest(String model, List<Message> messages, boolean stream) {
    }

    public record ChatResponse(Message message, boolean done) {
    }
}
