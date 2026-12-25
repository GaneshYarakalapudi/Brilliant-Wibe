package com.b78.studentapp.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import com.b78.studentapp.ai.ollama.OllamaApiModels;
import com.b78.studentapp.config.OllamaProperties;
import com.b78.studentapp.dto.AIChatRequest;
import com.b78.studentapp.dto.AIChatResponse;
import com.b78.studentapp.exception.InvalidAIChatRequestException;
import com.b78.studentapp.exception.OllamaProviderException;
import com.b78.studentapp.exception.OllamaUnavailableException;

@Service
public class AIChatService {

    private static final String SYSTEM_PROMPT = """
            You are StudentHub's AI academic assistant. Give clear, accurate, beginner-friendly answers
            to academic and general student questions, including Java, SQL, programming, and study topics.
            Use concise examples when useful. If you are unsure, say so rather than inventing facts.
            """;

    private final RestClient ollamaClient;
    private final OllamaProperties properties;

    public AIChatService(RestClient ollamaRestClient, OllamaProperties properties) {
        this.ollamaClient = ollamaRestClient;
        this.properties = properties;
    }

    public AIChatResponse answer(AIChatRequest request) {
        if (request.question() == null || request.question().isBlank()) {
            throw new InvalidAIChatRequestException("Question cannot be empty.");
        }

        List<OllamaApiModels.Message> messages = new ArrayList<>();
        messages.add(new OllamaApiModels.Message("system", SYSTEM_PROMPT));

        if (request.history() != null) {
            request.history().forEach(message -> messages.add(
                    new OllamaApiModels.Message(message.role(), message.content())));
        }
        messages.add(new OllamaApiModels.Message("user", request.question().trim()));

        OllamaApiModels.ChatResponse response;
        try {
            response = ollamaClient.post()
                    .uri("/api/chat")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new OllamaApiModels.ChatRequest(properties.model(), messages, false))
                    .retrieve()
                    .body(OllamaApiModels.ChatResponse.class);
        } catch (ResourceAccessException exception) {
            throw new OllamaUnavailableException(exception);
        } catch (RestClientResponseException exception) {
            throw new OllamaProviderException(
                    "Ollama returned HTTP " + exception.getStatusCode().value() + ".", exception);
        } catch (RestClientException exception) {
            throw new OllamaProviderException("Failed to read the response from Ollama.", exception);
        }

        if (response == null || response.message() == null || response.message().content() == null
                || response.message().content().isBlank()) {
            throw new OllamaProviderException("Ollama returned an empty answer.");
        }

        return new AIChatResponse(response.message().content().trim());
    }
}
