package com.b78.studentapp.config;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Validated
@ConfigurationProperties(prefix = "ollama")
public record OllamaProperties(
        @NotBlank String baseUrl,
        @NotBlank String model,
        @NotNull Duration timeout) {
}
