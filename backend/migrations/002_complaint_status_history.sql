USE student;

CREATE TABLE IF NOT EXISTS complaint_status_history (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  complaint_id INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  remark TEXT NOT NULL,
  changed_by INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_status_history_complaint_created (complaint_id, created_at)
);

INSERT INTO complaint_status_history
  (complaint_id, status, remark, changed_by, created_at)
SELECT c.id, c.status, 'Status recorded before timeline tracking', NULL, c.created_at
FROM complaints c
WHERE NOT EXISTS (
  SELECT 1
  FROM complaint_status_history h
  WHERE h.complaint_id = c.id
);
