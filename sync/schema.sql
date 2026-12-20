-- One row per sync code. id = SHA-256 of the code (hex); data = encrypted progress (base64).
CREATE TABLE IF NOT EXISTS blobs (
  id TEXT PRIMARY KEY,
  data BLOB NOT NULL,
  updated INTEGER NOT NULL
);
