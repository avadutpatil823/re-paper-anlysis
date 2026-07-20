# Database

MySQL database name:

```text
research_paper_analyzer
```

## Migration Files

`database/migrations/V1__initial_schema.sql` creates the Phase 1 schema.

The schema includes the requested core tables:

- `users`
- `roles`
- `papers`
- `paper_metadata`
- `paper_chunks`
- `analysis_history`
- `chat_history`
- `favorite_papers`
- `citations`

It also includes supporting tables needed by the requested features:

- `user_roles`
- `ai_usage_statistics`
- `export_history`

## Local MySQL Initialization

This project uses your existing MySQL installation on `localhost:3306`.

Run the files manually in this order:

```text
database/migrations/V1__initial_schema.sql
database/seed/V1__seed_roles.sql
```

Example:

```powershell
mysql -u root -p < database\migrations\V1__initial_schema.sql
mysql -u root -p < database\seed\V1__seed_roles.sql
```

Docker is not used for MySQL in this project.
