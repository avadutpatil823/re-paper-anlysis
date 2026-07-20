# Backend

Spring Boot 3.5.x backend for Intelligent Research Paper Analyzer.

## Configure

Edit:

```text
src/main/resources/application.yml
```

Important local properties:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/research_paper_analyzer?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
    username: root
    password: change_me

app:
  jwt:
    secret: change_this_to_a_very_long_random_secret_at_least_32_characters
  groq:
    api-key: change_me
    base-url: https://api.groq.com/openai/v1
    model: llama-3.3-70b-versatile
```

## Run

```powershell
mvn spring-boot:run
```

The backend runs on:

```text
http://localhost:8080
```

Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

## Initial Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/auth/profile`
- `GET /api/dashboard`
- `GET /api/papers`
- `POST /api/papers`
- `POST /api/ai/analysis`
- `POST /api/ai/chat`
- `POST /api/ai/search`
- `POST /api/ai/compare`
- `POST /api/ai/literature-review`
- `POST /api/ai/citations`
- `GET /api/admin/statistics`
- `GET /api/health`

## AI Runtime

Phase 4 uses:

- Apache PDFBox for local PDF extraction.
- Groq API for text generation, RAG, and paper analysis.
- Local ChromaDB for vector storage and retrieval.

If `app.groq.api-key` is still `change_me`, upload still extracts and chunks PDFs, but Groq-backed analysis/chat/retrieval will not run.

## Verify

```powershell
mvn compile
```
