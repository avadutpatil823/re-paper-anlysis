# System Architecture

## Goal

Intelligent Research Paper Analyzer is a local-only web application for uploading research PDFs, extracting text and metadata, generating AI analysis, chatting with individual papers using RAG, comparing papers, creating citations, and exporting research artifacts.

The application must run on a Windows development machine without cloud infrastructure. The only external AI dependency is the Groq API. MySQL and ChromaDB run locally.

## Runtime Topology

```text
React 19 + Vite
http://localhost:5173
        |
        | HTTPS optional locally, HTTP default
        v
Spring Boot 3.5.x API
http://localhost:8080
        |
        +--> MySQL 8
        |    localhost:3306
        |
        +--> Local file storage
        |    ./storage/papers
        |    ./storage/exports
        |
        +--> ChromaDB
        |    http://localhost:8000
        |
        +--> Groq API
```

## Backend Architecture

The backend follows clean architecture boundaries while staying idiomatic for Spring Boot.

```text
api
  controllers
  request/response DTOs
  validation entry points

application
  use cases
  services
  ports for AI, storage, vector search, export

domain
  entities
  value objects
  enums
  domain rules

infrastructure
  persistence repositories
  security
  JWT
  file storage
  PDF extraction
  Groq client
  ChromaDB client
  export implementations
```

Dependency direction:

```text
Controller -> Application Service -> Domain
Application Service -> Repository Port -> Infrastructure JPA Adapter -> MySQL
Application Service -> AI Port -> Infrastructure Groq Client Adapter
Application Service -> Vector Store Port -> Infrastructure ChromaDB Adapter
```

## Main Backend Modules

| Module | Responsibility |
| --- | --- |
| Auth | Register, login, forgot password token flow, JWT issuing, profile |
| Users | User profile, roles, admin user management |
| Papers | Upload, validation, metadata, full text, storage references |
| Processing | PDFBox text extraction, chunking, indexing |
| Analysis | Structured AI analysis, persistence, history |
| Chat | Paper-scoped RAG chat with citations and confidence |
| Compare | Multi-paper comparison table generation |
| Literature Review | Literature review generation from selected papers |
| Citations | APA, IEEE, MLA, Chicago, Harvard, BibTex |
| Search | Semantic search across all papers owned by a user |
| Export | PDF, DOCX, Markdown exports |
| Admin | Users, storage, logs, paper statistics |

## Security Model

- JWT bearer authentication for API requests.
- Passwords hashed with BCrypt.
- Role-based access with `ROLE_USER` and `ROLE_ADMIN`.
- Users can access only their own papers, analysis, chat history, citations, and favorites.
- Admin endpoints are restricted to `ROLE_ADMIN`.
- Uploaded files are validated by content type, extension, size, and PDF signature.
- Local file paths are generated server-side and never trusted from clients.
- DTO validation uses Jakarta Validation.
- Exceptions are normalized through a global exception handler.

## AI Processing Flow

```text
PDF upload
  -> Validate file
  -> Store original PDF locally
  -> Extract metadata with PDFBox
  -> Extract page-aware full text
  -> Persist paper and metadata in MySQL
  -> Split text into page-aware chunks
  -> Persist chunk records in MySQL
```

## RAG Chat Flow

```text
User asks a question for one paper
  -> Validate paper ownership
  -> Search relevant paper chunks
  -> Retrieve top chunks from MySQL
  -> Build grounded prompt with source chunks
  -> Groq API generates answer
  -> Response includes answer, page number, source paragraph, confidence score, citation
  -> Persist chat history
```

## Data Ownership

- MySQL is the system of record for users, papers, metadata, chunk metadata, generated analyses, chats, citations, favorites, and audit-style history.
- ChromaDB stores vector embeddings and metadata needed for vector search.
- Local disk stores original PDFs and exported files.

## Local-Only Constraints

- No AWS.
- No Kubernetes.
- No Docker Swarm.
- No Jenkins.
- No cloud database, object storage, queues, or hosted vector database.
- Docker Compose is used only to run local ChromaDB.
- MySQL uses the existing local Windows installation on `localhost:3306`.
