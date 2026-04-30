-- ============================================================
-- PlacePro — Database Setup Notes
-- ============================================================
-- This system uses your existing `placement_db` database.
-- The only NEW table created automatically by server.js is:
--
--   auth_users  (for JWT authentication)
--   Columns: id, email, password_hash, role, student_id
--
-- If you want to add sample data, run the inserts below.
-- ============================================================

USE placement_db;

-- Verify existing tables exist
SHOW TABLES;

-- ============================================================
-- OPTIONAL: Sample data for testing
-- ============================================================

-- Sample companies
INSERT IGNORE INTO company (name, industry, website, location, description) VALUES
('Infosys', 'IT Services', 'https://infosys.com', 'Bangalore', 'Leading IT company'),
('TCS', 'IT Services', 'https://tcs.com', 'Mumbai', 'Tata Consultancy Services'),
('Wipro', 'IT Services', 'https://wipro.com', 'Bangalore', 'Global IT company'),
('Google India', 'Technology', 'https://google.com', 'Hyderabad', 'World leader in tech'),
('Amazon India', 'E-commerce', 'https://amazon.in', 'Bangalore', 'Global e-commerce giant');

-- Sample jobs (run after companies are inserted)
INSERT IGNORE INTO job (company_id, title, description, requirements, salary_min, salary_max, deadline, posted_date, job_type) VALUES
(1, 'Software Engineer', 'Build scalable web apps', 'Java, Spring Boot, 6+ months experience', 3, 6, '2025-06-30', CURDATE(), 'Full-time'),
(2, 'Associate Developer', 'Work on enterprise systems', 'C#/.NET or Java, B.E./B.Tech', 3, 5, '2025-06-15', CURDATE(), 'Full-time'),
(3, 'Cloud Engineer', 'AWS/Azure infrastructure', 'AWS, Linux, Python', 4, 8, '2025-07-01', CURDATE(), 'Full-time'),
(4, 'STEP Intern', 'Software engineering internship', 'DSA, problem solving, any CS degree', 20, 30, '2025-05-31', CURDATE(), 'Internship'),
(5, 'SDE-1', 'Build customer-facing features', 'React, Node.js, behavioral round', 12, 18, '2025-06-20', CURDATE(), 'Full-time');

-- ============================================================
-- View auth_users (created automatically on first server start)
-- ============================================================
-- SELECT * FROM auth_users;
