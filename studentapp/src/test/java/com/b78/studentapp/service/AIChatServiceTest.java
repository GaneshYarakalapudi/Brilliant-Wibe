package com.b78.studentapp.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.time.Duration;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import com.b78.studentapp.config.OllamaProperties;
import com.b78.studentapp.dto.AIChatRequest;
import com.b78.studentapp.exception.InvalidAIChatRequestException;

class AIChatServiceTest {

    private MockRestServiceServer ollamaServer;
    private AIChatService aiChatService;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder().baseUrl("http://localhost:11434");
        ollamaServer = MockRestServiceServer.bindTo(builder).build();
        aiChatService = new AIChatService(
                builder.build(),
                new OllamaProperties("http://localhost:11434", "llama3.2:latest", Duration.ofSeconds(90)));
    }

    @Test
    void sendsQuestionAndHistoryToOllamaAndReturnsAnswer() {
        ollamaServer.expect(requestTo("http://localhost:11434/api/chat"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(jsonPath("$.model").value("llama3.2:latest"))
                .andExpect(jsonPath("$.stream").value(false))
                .andExpect(jsonPath("$.messages[0].role").value("system"))
                .andExpect(jsonPath("$.messages[1].content").value("I am learning Java."))
                .andExpect(jsonPath("$.messages[2].content").value("What is a loop?"))
                .andRespond(withSuccess(
                        "{\"message\":{\"role\":\"assistant\",\"content\":\"A loop repeats code.\"},\"done\":true}",
                        MediaType.APPLICATION_JSON));

        var response = aiChatService.answer(new AIChatRequest(
                "  What is a loop?  ",
                List.of(new AIChatRequest.Message("user", "I am learning Java."))));

        assertEquals("A loop repeats code.", response.answer());
        ollamaServer.verify();
    }

    @Test
    void rejectsBlankQuestionWithoutCallingOllama() {
        assertThrows(InvalidAIChatRequestException.class,
                () -> aiChatService.answer(new AIChatRequest("  ", List.of())));

        ollamaServer.verify();
    }
}
