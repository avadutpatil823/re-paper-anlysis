# Development Phases

## Phase 1 - Foundation

Deliverables:

- System architecture.
- Professional folder structure.
- MySQL schema.
- Seed roles.
- Local Docker Compose for ChromaDB only.
- SQL scripts for your existing local MySQL installation.

Completion criteria:

- The repository has clear backend, frontend, database, AI, docs, scripts, and storage areas.
- The database schema covers the requested tables and relationships.
- ChromaDB can be started with Docker Compose when Docker Desktop is available.
- MySQL schema can be created in the existing local MySQL installation.

## Phase 2 - Spring Boot Backend

Status: complete

Deliverables:

- Java 21 Spring Boot 3.5.x project.
- Maven dependencies.
- Security and JWT.
- Auth, user, paper, dashboard, admin base APIs.
- JPA entities and repositories mapped to Phase 1 schema.
- Swagger/OpenAPI.

Completion criteria:

- Backend runs at `http://localhost:8080`.
- Register/login/profile work.
- Authenticated paper metadata APIs work against MySQL.

## Phase 3 - React Frontend

Status: complete

Deliverables:

- React 19 Vite app.
- Tailwind CSS and Material UI setup.
- Routing, auth screens, dashboard, shell layout, dark mode.
- Upload, paper listing, analysis, chat, comparison, admin screens wired to backend contracts.

Completion criteria:

- Frontend runs at `http://localhost:5173`.
- Login flow stores JWT safely for local app usage.
- Core screens render responsively.

## Phase 4 - AI Integration

Status: complete

Deliverables:

- PDFBox extraction.
- Text chunking.
- LangChain4j Gemini chat and embedding services.
- ChromaDB vector indexing and retrieval.
- Paper analysis, chat, semantic search, comparison, literature review, citations.

Completion criteria:

- Uploading a PDF triggers extraction and indexing.
- Paper-scoped chat returns cited answers with page and source paragraph.
- Analysis results are persisted.

## Phase 5 - Testing

Deliverables:

- JUnit and Mockito backend tests.
- Service tests for auth, upload validation, paper ownership, analysis persistence.
- Repository tests where useful.
- Frontend smoke tests if tooling is added.

Completion criteria:

- Backend test suite runs reliably.
- Critical security and ownership rules are covered.

## Phase 6 - Local Setup Guide

Deliverables:

- Windows setup guide.
- IntelliJ backend run instructions.
- VS Code frontend run instructions.
- Existing local MySQL setup instructions.
- ChromaDB Docker Compose instructions.
- Gemini API key configuration.
- Troubleshooting checklist.

Completion criteria:

- A developer can run the full local application from a clean checkout.
