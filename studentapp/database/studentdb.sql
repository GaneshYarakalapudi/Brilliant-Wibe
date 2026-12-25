CREATE DATABASE IF NOT EXISTS studentdb;
USE studentdb;

-- Hibernate creates/updates the students table from Student.java.
-- Expected columns:
-- id        INT AUTO_INCREMENT PRIMARY KEY
-- firstname VARCHAR(255) NOT NULL
-- marks     INT

-- Optional manual table creation (use if you are not relying on Hibernate):
-- CREATE TABLE IF NOT EXISTS students (
--     id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
--     firstname VARCHAR(255) NOT NULL,
--     marks INT
-- );
