# JavaForge AI — Advanced Java Assistant

A full-stack AI-powered chatbot and study studio focused on **Advanced Java** concepts. It combines a curated local JSON knowledge base with the **Google Gemini API** for clear, grounded answers — and automatically switches to **offline mode** (serving answers directly from the local knowledge base) when no internet connection is available.

---

## Features

- **Hybrid Answer Engine (Online + Offline)**
  - **Online:** Enhances answers from the local Advanced Java knowledge base using the Gemini API (`GeminiService`).
  - **Offline / Fallback:** Detects connectivity quickly via a 1.5s TCP check against `generativelanguage.googleapis.com:443` and falls back directly to the local knowledge base whenever offline or if Gemini fails/times out.
  - **Smart Local Search:** Filters filler/stop words, maps `vs` / `versus` to `difference`, ranks matches by overlap ratio, and caches parsed JSON files in memory.
  - **Conversational Basics:** Handles greetings, thanks, and farewells naturally.
- **Curated Advanced Java Knowledge Base**
  - Collections (`collections.json`)
  - Multithreading (`multithreading.json`)
  - JDBC (`jdbc.json`)
  - Servlets (`servlets.json`)
  - Exception Handling (`exception-handling.json`)
- **User Authentication**
  - Registration and login backed by **PostgreSQL**, **Spring Data JPA**, and **BCrypt** password hashing.
  - Input validation with Jakarta Validation (valid email, password ≥ 8 chars with uppercase and special character).
- **Modern Frontend (`JavaForge AI`)**
  - Glassmorphic **Dark & Light Mode** (persisted in `localStorage`).
  - Split-screen Sign-In / Create Account view with syntax-highlighted Java preview.
  - Collapsible sidebar with **Topic Explorer** (starter questions across all 5 modules) and session **Recent Questions**.
  - Starter prompt bento grid, auto-expanding composer (`Enter` to send, `Shift + Enter` for newline), and Markdown rendering with fenced code blocks and one-click copy.
  - Fully responsive layout for desktop, tablet, and mobile.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Backend** | Java 17, Spring Boot 4.1.1, Spring WebMVC, Spring Data JPA, Spring Security (BCrypt), Jackson 3 |
| **Database** | PostgreSQL |
| **AI Integration** | Google Gemini API (`generateContent` REST endpoint) |
| **Frontend** | React 19, Vite 8, Lucide React |

---

## Project Structure

```text
java-chatbot/
├── chatbot/                         # Spring Boot backend
│   ├── src/main/java/com/chatbot/chatbot/
│   │   ├── ChatbotApplication.java
│   │   ├── config/SecurityConfig.java
│   │   ├── controller/
│   │   │   ├── AuthController.java
│   │   │   └── ChatController.java
│   │   ├── dto/
│   │   │   ├── LoginRequest.java
│   │   │   └── RegisterRequest.java
│   │   ├── entity/User.java
│   │   ├── model/
│   │   │   ├── ChatRequest.java
│   │   │   ├── ChatResponse.java
│   │   │   ├── KnowledgeFile.java
│   │   │   └── KnowledgeQuestion.java
│   │   ├── repository/UserRepository.java
│   │   └── service/
│   │       ├── AuthService.java
│   │       ├── ChatbotService.java
│   │       ├── GeminiService.java
│   │       ├── InternetService.java
│   │       └── LocalKnowledgeService.java
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   └── knowledge/advanced-java/ # Curated JSON knowledge base
│   └── pom.xml
│
└── frontend/                        # React + Vite frontend
    ├── src/
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.css
    │   ├── main.jsx
    │   └── components/
    │       ├── AuthModal.jsx
    │       └── ChatInterface.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Prerequisites

- **Java 17+**
- **Node.js 18+** and **npm**
- **PostgreSQL** running locally on port `5432`
- **Google Gemini API key** *(optional — required only for Gemini-enhanced online responses; offline local answers work without it)*

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/thanulingayath/java-chatbot.git
cd java-chatbot
```

### 2. Configure PostgreSQL

Create the database:

```sql
CREATE DATABASE chatbot_db;
```

Default database settings in `chatbot/src/main/resources/application.properties`:

```properties
server.port=8080
spring.datasource.url=jdbc:postgresql://localhost:5432/db_name
spring.datasource.username=postgres
spring.datasource.password=your_password
spring.jpa.hibernate.ddl-auto=update
```

Tables are created automatically on startup by Hibernate. Update the credentials in `application.properties` if your local PostgreSQL setup differs.

### 3. Run the Backend (`chatbot/`)

**Windows (PowerShell):**

```powershell
cd chatbot
$env:GEMINI_API_KEY="your_gemini_api_key"
.\mvnw.cmd spring-boot:run
```

**macOS / Linux:**

```bash
cd chatbot
export GEMINI_API_KEY="your_gemini_api_key"
./mvnw spring-boot:run
```

The API server runs at **`http://localhost:8080`**.

> **Note:** To use offline mode (or if you don't have an API key yet), you can start the backend without setting `GEMINI_API_KEY` — questions matching the local knowledge base will still be answered directly.

### 4. Run the Frontend (`frontend/`)

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## API Endpoints

| Method | Endpoint | Request Body | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | `{ "name": "...", "email": "...", "password": "..." }` | Register a new user account |
| `POST` | `/api/auth/login` | `{ "email": "...", "password": "..." }` | Authenticate an existing user |
| `POST` | `/api/chat` | `{ "question": "..." }` | Ask an Advanced Java question (`{ "answer": "..." }`) |

---

## Configuration

Key properties in `chatbot/src/main/resources/application.properties`:

| Property | Default | Description |
| :--- | :--- | :--- |
| `server.port` | `8080` | Backend HTTP port |
| `spring.datasource.url` | `jdbc:postgresql://localhost:5432/chatbot_db` | PostgreSQL JDBC URL |
| `spring.datasource.username` | `postgres` | Database username |
| `spring.datasource.password` | `test` | Database password |
| `gemini.api-key` | `${GEMINI_API_KEY:}` | Gemini API key from environment |
| `gemini.model` | `gemini-3.6-flash` | Gemini model ID |

CORS is currently configured for `http://localhost:5173` in `AuthController.java` and `ChatController.java`.

---

## Frontend Scripts

Run from the `frontend/` directory:

```bash
npm run dev      # Start Vite development server
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production build locally
npm run lint     # Run oxlint checks
```

---

## Security Notes

- **Never commit** API keys, real database passwords, or `.env` files — always pass `GEMINI_API_KEY` via environment variables.
- Before deploying to production, replace hardcoded `http://localhost:8080` API URLs and `http://localhost:5173` CORS origins with environment variables.
