USE student;

ALTER TABLE complaints
  ADD COLUMN severity ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium';

CREATE TABLE IF NOT EXISTS complaint_votes (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  complaint_id INT NOT NULL,
  user_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_complaint_vote_user (complaint_id, user_id),
  INDEX idx_complaint_votes_user (user_id)
);
