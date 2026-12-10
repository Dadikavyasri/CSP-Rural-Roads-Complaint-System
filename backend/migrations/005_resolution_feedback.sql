USE student;

ALTER TABLE complaints
  ADD COLUMN rating TINYINT NULL;

ALTER TABLE complaints
  ADD COLUMN feedback TEXT NULL;
