# 🎓 Brilliant Wibe - Student Management System

## 📌 Project Description

Brilliant Wibe is a web-based student management system for students and administrators. Students can view their academic progress, attendance, and study notes, while administrators can manage student profiles and academic records. The system includes secure JWT authentication and an AI study assistant connected to a local Ollama model.

## 🚀 Features

- Separate student and administrator portals.
- Student registration with school or college academic details.
- JWT authentication with role-based access control.
- Create and manage student records.
- Record marks and attendance, and let students view their own results.
- Upload and download study notes targeted to student profiles.
- AI Assistant for study questions using Ollama.
- Responsive interface for desktop and mobile screens.

## 🛠️ Technologies Used

- Java 17 and Spring Boot
- Spring Security and JWT
- Spring Data JPA and MySQL
- React and React Router
- Ollama for local AI chat
- Maven and npm

## ▶️ How to Run

### 1. Clone the repository

```bash
git clone https://github.com/GaneshYarakalapudi/Brilliant-Wibe.git
cd Brilliant-Wibe
```

### 2. Configure MySQL

Open `studentapp/src/main/resources/application.properties` and set the MySQL URL and username for your local database. Set the `DB_PASSWORD` environment variable for the database password. Hibernate updates the schema when the backend starts.

### 3. Run the backend

In a terminal, navigate to `studentapp/` and run:

```bash
mvn spring-boot:run
```

The API runs at `http://localhost:9060`.

### 4. Run the frontend

In another terminal, navigate to `hello-world-app/` and run:

```bash
npm install
npm start
```

Open `http://localhost:3000` in your browser.

Register the first administrator at `http://localhost:3000/admin/setup`. After initial setup, administrators can create additional admin accounts from the admin portal.

### 5. Enable the AI Assistant (optional)

Start Ollama and download the default model:

```bash
ollama pull llama3.2:latest
```

The backend expects Ollama at `http://localhost:11434`. Configure `OLLAMA_BASE_URL` or `OLLAMA_MODEL` to use another local endpoint or model.

## 🎯 Learning Outcomes

- Building a full-stack application with React and Spring Boot.
- Designing REST APIs and connecting a frontend to backend services.
- Implementing JWT authentication and role-based authorization.
- Working with relational data through Spring Data JPA and MySQL.
- Managing student marks, attendance, and file-based study resources.
- Integrating a locally hosted AI model into a web application.

## 👨‍💻 Developer

**Ganesh Yarakalapudi**

## 🔗 GitHub Repository

[Brilliant Wibe - Student Management System](https://github.com/GaneshYarakalapudi/Brilliant-Wibe)
