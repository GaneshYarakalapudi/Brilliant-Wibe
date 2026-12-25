# Brilliant Wibe Student Management System

Brilliant Wibe includes a Spring Boot REST API and a React student and administrator portal.

## Projects

- `studentapp/` — Spring Boot API, MySQL persistence, JWT authentication, academic records, study notes, and Ollama chat.
- `hello-world-app/` — React frontend.

## Run locally

Start the Spring Boot API from `studentapp/` with `mvn spring-boot:run`. It listens on port `9060` and uses the MySQL settings in `studentapp/src/main/resources/application.properties`. Set `DB_PASSWORD` to override the local database password.

Start the React frontend from `hello-world-app/` with `npm start`. It runs at `http://localhost:3000` and connects to the API at `http://localhost:9060`.

The AI Assistant also requires Ollama at `http://localhost:11434`; the backend defaults to `llama3.2:latest` and supports `OLLAMA_BASE_URL` and `OLLAMA_MODEL` overrides.
