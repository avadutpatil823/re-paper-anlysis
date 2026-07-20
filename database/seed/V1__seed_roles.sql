USE research_paper_analyzer;

INSERT INTO roles (name, description)
VALUES
  ('ROLE_USER', 'Standard authenticated user'),
  ('ROLE_ADMIN', 'Administrator with access to users, uploads, storage, logs, and statistics')
ON DUPLICATE KEY UPDATE
  description = VALUES(description);

