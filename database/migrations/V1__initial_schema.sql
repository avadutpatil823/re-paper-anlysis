CREATE DATABASE IF NOT EXISTS research_paper_analyzer
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE research_paper_analyzer;

CREATE TABLE roles (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  account_non_locked BOOLEAN NOT NULL DEFAULT TRUE,
  failed_login_attempts INT NOT NULL DEFAULT 0,
  password_reset_token VARCHAR(255),
  password_reset_expires_at TIMESTAMP NULL,
  last_login_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email),
  INDEX idx_users_reset_token (password_reset_token)
) ENGINE=InnoDB;

CREATE TABLE user_roles (
  user_id BIGINT NOT NULL,
  role_id BIGINT NOT NULL,
  PRIMARY KEY (user_id, role_id),
  CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE papers (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  title VARCHAR(500) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  storage_path VARCHAR(700) NOT NULL,
  content_type VARCHAR(100) NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  sha256_hash CHAR(64) NOT NULL,
  page_count INT NOT NULL DEFAULT 0,
  processing_status VARCHAR(40) NOT NULL DEFAULT 'UPLOADED',
  chroma_collection VARCHAR(180),
  uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_papers_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uk_papers_user_hash (user_id, sha256_hash),
  INDEX idx_papers_user_uploaded (user_id, uploaded_at),
  INDEX idx_papers_processing_status (processing_status)
) ENGINE=InnoDB;

CREATE TABLE paper_metadata (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  paper_id BIGINT NOT NULL UNIQUE,
  authors TEXT,
  abstract_text LONGTEXT,
  journal VARCHAR(255),
  conference_name VARCHAR(255),
  publication_year INT,
  doi VARCHAR(255),
  arxiv_id VARCHAR(120),
  publisher VARCHAR(255),
  keywords TEXT,
  references_text LONGTEXT,
  extracted_metadata_json JSON,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_paper_metadata_paper FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE CASCADE,
  INDEX idx_metadata_publication_year (publication_year),
  INDEX idx_metadata_doi (doi)
) ENGINE=InnoDB;

CREATE TABLE paper_chunks (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  paper_id BIGINT NOT NULL,
  chunk_index INT NOT NULL,
  page_number INT NOT NULL,
  section_title VARCHAR(255),
  content LONGTEXT NOT NULL,
  token_count INT NOT NULL DEFAULT 0,
  chroma_document_id VARCHAR(255),
  embedding_model VARCHAR(120),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_paper_chunks_paper FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE CASCADE,
  UNIQUE KEY uk_chunks_paper_index (paper_id, chunk_index),
  INDEX idx_chunks_paper_page (paper_id, page_number),
  INDEX idx_chunks_chroma_document (chroma_document_id)
) ENGINE=InnoDB;

CREATE TABLE analysis_history (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  paper_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  analysis_type VARCHAR(60) NOT NULL,
  executive_summary LONGTEXT,
  detailed_summary LONGTEXT,
  objectives LONGTEXT,
  methodology LONGTEXT,
  dataset_used LONGTEXT,
  algorithms LONGTEXT,
  experimental_setup LONGTEXT,
  results LONGTEXT,
  performance_metrics LONGTEXT,
  advantages LONGTEXT,
  limitations LONGTEXT,
  research_gap LONGTEXT,
  future_work LONGTEXT,
  novel_contributions LONGTEXT,
  keywords TEXT,
  conclusion LONGTEXT,
  raw_response_json JSON,
  model_name VARCHAR(120),
  prompt_tokens INT NOT NULL DEFAULT 0,
  completion_tokens INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_analysis_paper FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE CASCADE,
  CONSTRAINT fk_analysis_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_analysis_user_created (user_id, created_at),
  INDEX idx_analysis_paper_created (paper_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE chat_history (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  paper_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  question LONGTEXT NOT NULL,
  answer LONGTEXT NOT NULL,
  page_number INT,
  source_paragraph LONGTEXT,
  confidence_score DECIMAL(5,4),
  citation TEXT,
  retrieved_chunk_ids JSON,
  model_name VARCHAR(120),
  prompt_tokens INT NOT NULL DEFAULT 0,
  completion_tokens INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_chat_paper FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_chat_user_created (user_id, created_at),
  INDEX idx_chat_paper_created (paper_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE favorite_papers (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  paper_id BIGINT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_favorite_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_favorite_paper FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE CASCADE,
  UNIQUE KEY uk_favorite_user_paper (user_id, paper_id),
  INDEX idx_favorites_user (user_id)
) ENGINE=InnoDB;

CREATE TABLE citations (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  paper_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  citation_style VARCHAR(40) NOT NULL,
  citation_text LONGTEXT NOT NULL,
  bibtex_key VARCHAR(180),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_citations_paper FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE CASCADE,
  CONSTRAINT fk_citations_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_citations_user_style (user_id, citation_style),
  INDEX idx_citations_paper (paper_id)
) ENGINE=InnoDB;

CREATE TABLE ai_usage_statistics (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  paper_id BIGINT,
  operation_type VARCHAR(60) NOT NULL,
  model_name VARCHAR(120),
  prompt_tokens INT NOT NULL DEFAULT 0,
  completion_tokens INT NOT NULL DEFAULT 0,
  total_tokens INT NOT NULL DEFAULT 0,
  estimated_cost DECIMAL(12,6) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ai_usage_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_ai_usage_paper FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE SET NULL,
  INDEX idx_ai_usage_user_created (user_id, created_at),
  INDEX idx_ai_usage_operation (operation_type)
) ENGINE=InnoDB;

CREATE TABLE export_history (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  paper_id BIGINT,
  export_type VARCHAR(40) NOT NULL,
  export_path VARCHAR(700) NOT NULL,
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_export_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_export_paper FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE SET NULL,
  INDEX idx_export_user_created (user_id, created_at)
) ENGINE=InnoDB;

