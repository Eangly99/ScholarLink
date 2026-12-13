-- Timestamps stay ISO-8601 TEXT: the UI slices and formats them as strings.
CREATE TABLE applications (
  id TEXT PRIMARY KEY,
  person_id TEXT NOT NULL,
  person_name TEXT NOT NULL,
  person_name_km TEXT NOT NULL,
  service_id TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  status TEXT NOT NULL,
  score INTEGER NOT NULL,
  checks JSONB NOT NULL,
  motivation TEXT NOT NULL,
  consent_id TEXT NOT NULL,
  reviewer_id TEXT,
  reviewer_note TEXT,
  created_at TEXT NOT NULL,
  reviewed_at TEXT,
  decided_at TEXT,
  UNIQUE (person_id, service_id)
);
CREATE INDEX applications_provider ON applications (provider_id);

CREATE TABLE application_documents (
  application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  slot TEXT NOT NULL,
  name TEXT NOT NULL,
  mime TEXT NOT NULL,
  content BYTEA NOT NULL,
  position SERIAL,
  PRIMARY KEY (application_id, slot)
);

CREATE TABLE consents (
  id TEXT PRIMARY KEY,
  person_id TEXT NOT NULL,
  granted_at TEXT NOT NULL,
  expires_at BIGINT NOT NULL
);

CREATE TABLE audit_log (
  id BIGSERIAL PRIMARY KEY,
  actor_id TEXT NOT NULL,
  role TEXT NOT NULL,
  subject_id TEXT,
  path TEXT NOT NULL,
  purpose TEXT NOT NULL,
  consent_id TEXT,
  status_code INTEGER NOT NULL,
  at TEXT NOT NULL
);
CREATE INDEX audit_log_subject ON audit_log (subject_id, id DESC);

-- One file per person per slot: "photo", or a check key for proof the student sends for a missing record.
CREATE TABLE uploads (
  person_id TEXT NOT NULL,
  slot TEXT NOT NULL,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  name TEXT NOT NULL,
  at TEXT NOT NULL,
  content BYTEA NOT NULL,
  PRIMARY KEY (person_id, slot)
);
