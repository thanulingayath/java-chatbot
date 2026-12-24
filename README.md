# JavaForge AI — Java & Spring Boot Assistant

A full-stack AI-powered chatbot and study studio covering **Core Java, OOP, Collections, Multithreading, Exception Handling, JDBC, SQL, PostgreSQL, Servlets, JSP, Hibernate, JPA, Spring Framework, and Spring Boot**.

It combines a curated **431-question local JSON knowledge base** with the **Google Gemini API** for clear, grounded answers — and automatically switches to **offline mode** (serving answers directly from the local knowledge base) when no internet connection is available or if Gemini times out.

---

## Live Architecture

| Layer | Hosting | Technology |
| :--- | :--- | :--- |
| **Frontend** | **Vercel** | React 19, Vite 8, Lucide React |
| **Backend** | **Render** (Docker) | Java 17, Spring Boot 4.1.1, Spring WebMVC, Spring Data JPA, Spring Security (BCrypt), Jackson 3 |
| **Database** | **Neon** | Serverless PostgreSQL (`ap-southeast-1` Singapore) |
| **AI Engine** | **Google Gemini API** | `generateContent` REST endpoint (`RestClient` with timeouts + local KB fallback) |

---

## Features

- **Hybrid Answer Engine (Online + Offline)**
  - **Online:** Enhances answers from the local knowledge base using the Gemini API while preserving Markdown headings, bullet lists, and code examples.
  - **Offline / Fallback:** Quickly checks connectivity via a 1.5s TCP probe to `generativelanguage.googleapis.com:443` (with 3s connect / 10s read timeouts on Gemini) and returns answers directly from the local JSON knowledge base when offline or if Gemini fails.
  - **Smart Local Search:** Filters filler/stop words, supports 2-letter tech acronyms (`DI`, `IO`, `GC`, `EL`, `PK`, `FK`, `L1`, `L2`), maps `vs` / `versus` to `difference`, ranks matches by overlap ratio, and caches parsed JSON files in memory.
  - **Conversational Basics:** Handles greetings, thanks, and farewells naturally.
- **Comprehensive Knowledge Base (431 Q&As across 11 JSON files)**
  - Detailed Markdown answers with comparison tables and practical Java / SQL / JSP code snippets.
- **User Authentication**
  - Registration and login backed by **PostgreSQL**, **Spring Data JPA**, and **BCrypt** password hashing.
  - Jakarta Bean Validation (`@NotBlank`, `@Email`, password ≥ 8 chars with uppercase and special character).
- **Modern Frontend (`JavaForge AI`)**
  - Glassmorphic **Dark & Light Mode** (persisted in `localStorage`).
  - Split-screen Sign-In / Create Account view with syntax-highlighted Java preview.
  - Collapsible sidebar with **Topic Explorer** (7 topic groups) and session **Recent Questions**.
  - Starter prompt bento grid, auto-expanding composer (`Enter` to send, `Shift + Enter` for newline), and Markdown rendering with fenced code blocks and one-click copy.
  - Fully responsive across desktop, tablet, and mobile.
- **Production-Ready Configuration**
  - Environment-variable config for port, database, CORS origins, Gemini key/model, and frontend API URL.
  - Global `CorsConfigurationSource` in `SecurityConfig.java` supporting comma-separated origins.
  - Multi-stage Java 17 Maven + JRE 17 Alpine `Dockerfile` for lightweight container deployments.

---

## Knowledge Base Breakdown (431 Q&As)

| Topic File | Questions | Coverage |
| :--- | :---: | :--- |
| `core-java.json` | **55** | JDK/JRE/JVM, data types, wrappers, String pool, `equals`/`hashCode`, JVM memory, GC, lambdas, Streams, `Optional`, generics, records, sealed classes, immutability, ClassLoader, JIT, `java.time`, `BigDecimal`, IO/NIO |
| `multithreading.json` | **46** | Threads, lifecycle, sync, deadlock, `volatile`, `ExecutorService`, `ThreadPoolExecutor`, JMM & happens-before, `CompletableFuture`, `ReentrantLock`, `ReadWriteLock`, `StampedLock`, `CountDownLatch`/`CyclicBarrier`, `Semaphore`, `ThreadLocal`, `LongAdder`, ABA problem, virtual threads (Java 21) |
| `spring-boot.json` | **44** | Spring vs Spring Boot, IoC/DI, bean lifecycle & scopes, stereotypes, auto-configuration, starters, `DispatcherServlet`, `@RestControllerAdvice`, AOP, Spring Security, JWT vs Session, CORS & preflight, `RestClient`/`WebClient`, caching, `@Async`/`@Scheduled`, Actuator, OpenAPI, Resilience4j, testing, Docker, Microservices |
| `servlets.json` | **43** | Servlet lifecycle, thread safety, `jakarta.servlet` vs `javax.servlet`, `doGet`/`doPost`, `forward` vs `sendRedirect`, sessions/cookies (`HttpOnly`/`Secure`/`SameSite`), `FilterChain`, listeners, `@MultipartConfig`, `AsyncContext`, URL patterns |
| `jdbc.json` | **40** | Drivers, `Statement`/`PreparedStatement`/`CallableStatement`, `DataSource` vs `DriverManager`, HikariCP, `ResultSet` types & concurrency, `Savepoint`, batch inserts (`reWriteBatchedInserts`), `NULL`/`wasNull()`, `JdbcTemplate`/`JdbcClient`, `java.time`, `BLOB`/`CLOB`, connection leaks |
| `hibernate-jpa.json` | **38** | ORM, JPA vs Hibernate, entity lifecycle, relationships & `mappedBy`, `CascadeType`/`orphanRemoval`, `LAZY`/`EAGER`, N+1 problem & fixes, dirty checking, L1/L2 cache, locking, JPQL/Native/Criteria, `@Embeddable`, inheritance, composite keys, auditing, soft deletes, OSIV, `@Transactional` propagation, Flyway/Liquibase, projections |
| `sql-postgresql.json` | **38** | DDL/DML/DQL/DCL/TCL, keys/constraints, JOINs, `WHERE` vs `HAVING`, `DELETE`/`TRUNCATE`/`DROP`, normalization, ACID, isolation levels, MVCC, indexes (B-Tree/Hash/GIN/GiST/Covering), CTEs, window functions, `EXPLAIN ANALYZE`, `JSONB`, `UPSERT`, `RETURNING`, keyset pagination, `VACUUM`, WAL, triggers, `PgBouncer`, `pg_dump` |
| `collections.json` | **35** | JCF hierarchy, Big-O table, `ArrayList` & `HashMap` internals, `LinkedList`, `ConcurrentHashMap`, `LinkedHashMap` LRU cache, `TreeMap`/`TreeSet`, `HashSet`, `Comparable`/`Comparator`, fail-fast vs fail-safe, `CopyOnWriteArrayList`, `ArrayDeque`, `EnumSet`/`EnumMap`, `NavigableMap`, `computeIfAbsent`/`merge`, `List.of()` vs `Arrays.asList()` |
| `oop.json` | **35** | 4 pillars, overloading vs overriding, abstract class vs interface, association/aggregation/composition, coupling/cohesion, SOLID, static/dynamic binding, upcasting/downcasting, initialization order, DIP vs DI, GoF design patterns (Singleton, Factory, Builder, Adapter, Decorator, Proxy, Facade, Strategy, Observer), DRY/KISS/YAGNI, Law of Demeter |
| `exception-handling.json` | **31** | `Throwable` hierarchy, checked vs unchecked, `Error` vs `Exception`, `StackOverflowError` vs `OutOfMemoryError`, `try`/`catch`/`finally`, `try-with-resources`, suppressed exceptions, `throw` vs `throws`, `final`/`finally`/`finalize`, custom exceptions, `ClassNotFoundException` vs `NoClassDefFoundError`, `ConcurrentModificationException`, overriding rules, Streams, RFC 7807 `ProblemDetail` |
| `jsp.json` | **26** | JSP lifecycle, directives, scripting elements, 9 implicit objects, 4 scopes, static vs dynamic include, action tags, EL & operators, JSTL (`c:`, `fmt:`, `fn:`), custom tags & tag files, MVC with Servlet+JSP, error handling, XSS escaping, PRG pattern |

---

## Project Structure

```text
java-chatbot/
├── .gitattributes                   # Linguist config (highlights Java backend)
├── .gitignore
├── README.md
├── chatbot/                         # Spring Boot backend
│   ├── Dockerfile                   # Multi-stage Maven + JRE 17 Alpine image
│   ├── .dockerignore
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/chatbot/chatbot/
│       │   ├── ChatbotApplication.java
│       │   ├── config/SecurityConfig.java
│       │   ├── controller/
│       │   │   ├── AuthController.java
│       │   │   └── ChatController.java
│       │   ├── dto/
│       │   │   ├── LoginRequest.java
│       │   │   └── RegisterRequest.java
│       │   ├── entity/User.java
│       │   ├── model/
│       │   │   ├── ChatRequest.java
│       │   │   ├── ChatResponse.java
│       │   │   ├── KnowledgeFile.java
│       │   │   └── KnowledgeQuestion.java
│       │   ├── repository/UserRepository.java
│       │   └── service/
│       │       ├── AuthService.java
│       │       ├── ChatbotService.java
│       │       ├── GeminiService.java
│       │       ├── InternetService.java
│       │       └── LocalKnowledgeService.java
│       └── resources/
│           ├── application.properties
│           └── knowledge/advanced-java/   # 11 JSON files (431 Q&As)
└── frontend/                        # React + Vite frontend
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        ├── main.jsx
        └── components/
            ├── AuthModal.jsx
            └── ChatInterface.jsx
```

---

## Run Locally

### Prerequisites
- **Java 17+**
- **Node.js 18+** and **npm**
- **PostgreSQL** running on port `5432`
- **Google Gemini API key** *(optional — local knowledge base answers work without it)*

### 1. Clone the repository
```bash
git clone https://github.com/thanulingayath/java-chatbot.git
cd java-chatbot
```

### 2. Create the local PostgreSQL database
```sql
CREATE DATABASE chatbot_db;
```
Tables are created automatically on startup via Hibernate (`spring.jpa.hibernate.ddl-auto=update`).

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

Runs at **`http://localhost:8080`**.

### 4. Run the Frontend (`frontend/`)
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`**.

---

## Environment Variables

### Backend (`chatbot/src/main/resources/application.properties`)
| Variable | Local Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8080` | HTTP server port (set automatically by Render) |
| `DB_URL` | `jdbc:postgresql://localhost:5432/chatbot_db` | PostgreSQL JDBC URL (add `?sslmode=require` on Neon) |
| `DB_USERNAME` | `postgres` | Database username |
| `DB_PASSWORD` | `test` | Database password |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Allowed frontend origin(s), comma-separated |
| `GEMINI_API_KEY` | *(empty)* | Google Gemini API key |
| `GEMINI_MODEL` | `gemini-3.6-flash` | Gemini model ID |

### Frontend (`frontend/`)
| Variable | Local Default | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:8080` | Deployed backend base URL (no trailing slash) |

---

## API Endpoints

| Method | Endpoint | Request Body | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | `{ "name": "...", "email": "...", "password": "..." }` | Register a new user |
| `POST` | `/api/auth/login` | `{ "email": "...", "password": "..." }` | Authenticate an existing user |
| `POST` | `/api/chat` | `{ "question": "..." }` | Ask a question (`{ "answer": "..." }`) |

---

## Deployment Summary (Neon + Render + Vercel)

1. **Database (Neon):** Create a PostgreSQL project in `ap-southeast-1 (Singapore)` and copy the direct host (without `-pooler`), database name, username, and password.
2. **Backend (Render):** New **Web Service** → Root Directory `chatbot` → Runtime **`Docker`** → Region `Singapore` → set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `GEMINI_API_KEY`, and `CORS_ALLOWED_ORIGINS`.
3. **Frontend (Vercel):** Import repo → Root Directory `frontend` → Framework `Vite` → set `VITE_API_URL` to the live Render URL → Deploy.
4. **Connect CORS:** Update `CORS_ALLOWED_ORIGINS` on Render to the live Vercel URL and redeploy.

*(To view registered users in Neon Console → **SQL Editor**, run: `SELECT id, name, email, role FROM users ORDER BY id DESC;`)*

---

## Security Notes

- **Never commit** API keys, database passwords, `.env` files, or `.metadata/` to GitHub.
- Store secrets exclusively in host environment variables (Render / Vercel).
