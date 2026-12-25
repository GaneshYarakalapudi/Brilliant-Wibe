# Brilliant Wibe Student Management System

Brilliant Wibe is a student and administrator portal for managing academic records and sharing study resources. It combines a React frontend with a Spring Boot REST API and MySQL persistence.

## Features

- Student and administrator sign-in with JWT authentication and role-based access.
- Student registration with school or college academic profiles.
- Student record management, marks, and attendance tools for administrators.
- Student views for marks, attendance, and study notes targeted to their academic profile.
- File-backed study note uploads and downloads.
- An AI Assistant connected to a locally running Ollama model.
- Responsive portal pages for desktop and mobile screens.

## Project structure

| Folder | Contents |
| --- | --- |
| `studentapp/` | Spring Boot API, MySQL entities and repositories, authentication, academic records, notes, and Ollama integration |
| `hello-world-app/` | React frontend for student and administrator portals |

## Requirements

- Java 17 or newer and Maven
- Node.js 20 or newer and npm
- MySQL Server
- Ollama with the configured model, if using the AI Assistant

## Run locally

### 1. Configure MySQL

Review `studentapp/src/main/resources/application.properties` and set the MySQL URL and username for your local server. The password can be provided with the `DB_PASSWORD` environment variable. Hibernate uses `ddl-auto=update` to update the schema when the backend starts.

### 2. Start the backend

From the `studentapp/` directory, run:

```bash
mvn spring-boot:run
```

The API listens at `http://localhost:9060`.

### 3. Start the frontend

In another terminal, from `hello-world-app/`, run:

```bash
npm install
npm start
```

Open `http://localhost:3000` to use the portal.

### 4. Enable the AI Assistant (optional)

Start Ollama locally and make sure the configured model is available. The backend defaults to `llama3.2:latest` at `http://localhost:11434`. Use `OLLAMA_BASE_URL` and `OLLAMA_MODEL` to select another local Ollama endpoint or model.

## First administrator

Open `http://localhost:3000/admin/setup` to register the first administrator. Public first-admin setup closes after that account is created. Additional administrator accounts must be registered by a signed-in administrator.

## API and frontend checks

Run backend tests from `studentapp/` with `mvn test`. Run frontend route tests from `hello-world-app/` with:

```bash
npm test -- --watchAll=false --runInBand
```

The frontend uses the existing backend endpoints and does not store chat conversations in the database.
