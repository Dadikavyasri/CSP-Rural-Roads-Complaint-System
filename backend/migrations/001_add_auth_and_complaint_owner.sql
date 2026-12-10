USE student;

ALTER TABLE stu
  ADD COLUMN role ENUM('citizen', 'admin') NOT NULL DEFAULT 'citizen';

ALTER TABLE complaints
  ADD COLUMN user_id INT NULL;

CREATE INDEX idx_complaints_user_id ON complaints(user_id);
