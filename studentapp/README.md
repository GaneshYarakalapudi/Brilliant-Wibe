# Student Management System

Spring Boot REST API project using Maven, Spring Web, Spring Data JPA, MySQL Driver, Lombok and Spring Boot DevTools.

## Requirements
- Java 17
- Maven (or Eclipse/STS with Maven support)
- MySQL Server
- Postman (optional, for testing)

## Database setup
Run `database/studentdb.sql` in MySQL Workbench. Then check `src/main/resources/application.properties`.

Default local configuration:
- Database: `studentdb`
- Username: `root`
- Password: `root` (change this to your own password)

You can also set an environment variable named `DB_PASSWORD` to override the password.

## Import into Eclipse / STS
1. Extract the ZIP file.
2. Open Eclipse/STS.
3. Choose File > Import > Maven > Existing Maven Projects.
4. Select the extracted `StudentManagementSystem` folder.
5. Finish and wait for Maven to download dependencies.
6. Open `StudentAppApplication.java`.
7. Run As > Java Application or Spring Boot App.

## REST API endpoints

Base URL: `http://localhost:9060/student`

| Operation | Method | URL |
|---|---|---|
| Create student | POST | `/create` |
| Get all students | GET | `/get` |
| Get student by ID | GET | `/get/{id}` |
| Update student | PUT | `/update/{id}` |
| Delete student by ID | DELETE | `/delete/{id}` |

### POST request body
POST `http://localhost:8080/student/create`

```json
{
  "firstname": "Ganesh",
  "marks": 85
}
```

The `id` is generated automatically by MySQL. Do not send an ID when creating a student.

### PUT request body
PUT `http://localhost:8080/student/update/1`

```json
{
  "firstname": "Ganesh",
  "marks": 95
}
```

### GET all
GET `http://localhost:8080/student/get`

### GET by ID
GET `http://localhost:8080/student/get/1`

### DELETE by ID
DELETE `http://localhost:8080/student/delete/1`

## React connection
The controller allows requests from `http://localhost:3000` using `@CrossOrigin`.
Your React app should send requests to `http://localhost:9060/student/...`.

## AI chatbot (Ollama)

The Ask AI page uses a locally running Ollama service. Install Ollama, then download the configured model:

```powershell
ollama pull llama3.2:latest
```

Keep Ollama running at `http://localhost:11434`. The default model and URL are configured in
`src/main/resources/application.properties`; override them with `OLLAMA_BASE_URL` and `OLLAMA_MODEL`
environment variables if needed. No AI credentials are required.

Start the backend from `studentapp` and the React app from `hello-world-app`:

```powershell
mvn spring-boot:run
```

```powershell
npm start
```

Open `http://localhost:3000` and select **Ask AI**. The chat API is
`POST http://localhost:9060/ai/chat`; it accepts a `question` and optional conversation `history`,
and responds with an `answer`. Conversation history is kept in the current browser session and is not
stored in MySQL.

## Notes
- `spring.jpa.hibernate.ddl-auto=update` lets Hibernate create/update the table based on the entity.
- Lombok is included as requested, but this project uses ordinary getters and setters so it works without Lombok annotation processing configured in the IDE.
- If your React development server uses a different port, update the `@CrossOrigin` origin in `StudentController.java`.

## First administrator setup

Open /admin/setup to create the first administrator. This public endpoint stops accepting registrations after the first ADMIN account is created. Additional administrator accounts can be created only by an authenticated ADMIN using the **Register admin** page.
For quick first-time setup, the initial form asks only for admin name, email, and password with confirmation. Employee ID and phone can be added when an existing admin registers another administrator.

## School and college notes targeting

The existing `study_notes` and `accounts` tables are extended with nullable audience columns through the existing Hibernate `ddl-auto=update` setting. This is additive: existing rows and uploaded files remain in place. Older notes/accounts without an academic level are treated as legacy college records; a legacy student with no semester is not filtered out by a guessed semester cap.

Admins upload School notes with a class, optional/all section, and academic year, or College notes with course, department, optional semester, and academic year. Use `ALL` for a wildcard. The student `/notes` response is filtered on the server from the signed-in account profile, and the download endpoint enforces the same match. New student registration captures school or college details; admins can register students and filter the academic roster from the Admin navigation.
