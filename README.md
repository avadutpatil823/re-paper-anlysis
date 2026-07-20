# Intelligent Research Paper Analyzer

Local-only AI-powered research paper analysis application.

This repository is being built phase by phase.

## Phase Status

- Phase 1: System architecture, folder structure, database schema - complete
- Phase 2: Spring Boot backend - complete
- Phase 3: React frontend - complete
- Phase 4: AI integration - complete
- Phase 5: Testing - pending
- Phase 6: Local setup guide - pending

## Local Ports

| Service | URL |
| --- | --- |
| Backend | http://localhost:8080 |
| Frontend | http://localhost:5173 |
| MySQL | localhost:3306, installed directly on your Windows machine |
| ChromaDB | http://localhost:8000, local Docker container |

## Technology Stack

Backend: Java 21, Spring Boot 3.5.x, Maven, Spring Security, JWT, Spring Data JPA, Hibernate, MySQL 8, Lombok, Validation, Swagger/OpenAPI.

Frontend: React 19, Vite, Tailwind CSS, Material UI, React Router, React Query, Axios.

AI: Groq API, Apache PDFBox, local ChromaDB, Retrieval Augmented Generation.

## Repository Layout

```text
backend/      Spring Boot application
frontend/     React Vite application
database/     MySQL schema, migrations, and seed data
ai/           RAG notes, prompt templates, ChromaDB collection design
docs/         Architecture and phase documentation
scripts/      Local helper scripts
storage/      Local runtime files for PDFs and exports
```

## Phase 1 Files

- `docs/ARCHITECTURE.md`
- `docs/FOLDER_STRUCTURE.md`
- `docs/PHASES.md`
- `database/migrations/V1__initial_schema.sql`
- `database/seed/V1__seed_roles.sql`
- `docker-compose.yml` for ChromaDB only

## Local Database

This project uses your existing local MySQL installation on `localhost:3306`.

Run these SQL files in MySQL before starting the backend:

1. `database/migrations/V1__initial_schema.sql`
2. `database/seed/V1__seed_roles.sql`

Docker is not used for MySQL.

## Backend Configuration

Backend properties are in:

```text
backend/src/main/resources/application.yml
```

Change these values for your machine:

- `spring.datasource.username`
- `spring.datasource.password`
- `app.jwt.secret`
- `app.groq.api-key`

## Phase 4 AI Runtime

For upload indexing, analysis, chat, search, comparison, literature review, and citations:

- Start ChromaDB from `docker-compose.yml`.
- Configure `app.groq.api-key` in `backend/src/main/resources/application.yml`.
- Run the backend from `backend`.
- Run the frontend from `frontend`.
