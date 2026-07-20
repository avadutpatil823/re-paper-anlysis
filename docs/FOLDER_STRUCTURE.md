# Folder Structure

```text
intelligent-research-paper-analyzer/
  backend/
    pom.xml
    src/
      main/
        java/
          com/localpaperanalyzer/
            IntelligentResearchPaperAnalyzerApplication.java
            api/
              controller/
              dto/
              mapper/
            application/
              service/
              port/
              usecase/
            domain/
              entity/
              enumtype/
              exception/
              valueobject/
            infrastructure/
              ai/
              chroma/
              config/
              export/
              file/
              pdf/
              persistence/
              security/
              swagger/
              web/
        resources/
          application.yml
      test/
        java/
          com/localpaperanalyzer/
  frontend/
    package.json
    vite.config.js
    src/
      app/
      components/
      features/
        auth/
        dashboard/
        papers/
        analysis/
        chat/
        comparison/
        literature-review/
        citations/
        search/
        export/
        admin/
      layouts/
      routes/
      services/
      styles/
      utils/
  database/
    migrations/
    seed/
  ai/
    prompts/
    rag/
    chroma/
  docs/
  scripts/
  storage/
    papers/
    exports/
```

## Backend Package Rules

- `api` may call `application`, but not `infrastructure` directly.
- `application` owns use cases and transaction boundaries.
- `domain` contains business concepts and should not depend on Spring.
- `infrastructure` implements persistence, security, AI clients, file storage, and framework integration.

## Frontend Feature Rules

- Shared UI lives in `components`.
- Route-level feature code lives in `features`.
- API clients live in `services`.
- Layout shells live in `layouts`.
- Router definitions live in `routes`.

