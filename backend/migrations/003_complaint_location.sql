USE student;

ALTER TABLE complaints ADD COLUMN district VARCHAR(100) NULL;
ALTER TABLE complaints ADD COLUMN mandal VARCHAR(100) NULL;
ALTER TABLE complaints ADD COLUMN village VARCHAR(100) NULL;
ALTER TABLE complaints ADD COLUMN latitude DECIMAL(10,7) NULL;
ALTER TABLE complaints ADD COLUMN longitude DECIMAL(10,7) NULL;

CREATE INDEX idx_complaints_coordinates ON complaints(latitude, longitude);
