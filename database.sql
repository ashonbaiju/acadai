-- BCA Smart Attendance & Dynamic Subjects Database Seed Script
-- Compatible with XAMPP MySQL (phpMyAdmin)

CREATE DATABASE IF NOT EXISTS `bca_attendance_db`;
USE `bca_attendance_db`;

-- 1. Create Students Table (Stripped of Marks columns)
CREATE TABLE IF NOT EXISTS `students` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `semester` VARCHAR(20) NOT NULL,
  `attendance` INT NOT NULL DEFAULT 80,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Create Subjects Table (NEW)
CREATE TABLE IF NOT EXISTS `subjects` (
  `code` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `semester` VARCHAR(20) NOT NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Create Attendance Logs Table
CREATE TABLE IF NOT EXISTS `attendance_logs` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `lecture_date` DATE NOT NULL,
  `subject` VARCHAR(100) NOT NULL,
  `semester` VARCHAR(20) NOT NULL,
  `student_id` VARCHAR(50) NOT NULL,
  `status` VARCHAR(20) NOT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Seed Subjects Table with high-fidelity BCA course selections
INSERT INTO `subjects` (`code`, `name`, `semester`) VALUES
-- Semester 1
('BCA101', 'English I', 'Semester 1'),
('BCA102', 'Mathematics I', 'Semester 1'),
('BCA103', 'Fundamentals of IT', 'Semester 1'),
('BCA104', 'C Programming', 'Semester 1'),
-- Semester 2
('BCA201', 'English II', 'Semester 2'),
('BCA202', 'Mathematics II', 'Semester 2'),
('BCA203', 'Database Management Systems', 'Semester 2'),
('BCA204', 'Data Structures', 'Semester 2'),
-- Semester 3
('BCA301', 'Java Programming', 'Semester 3'),
('BCA302', 'Operating Systems', 'Semester 3'),
('BCA303', 'Software Engineering', 'Semester 3'),
('BCA304', 'Computer Networks', 'Semester 3'),
-- Semester 4
('BCA401', 'Python Programming', 'Semester 4'),
('BCA402', 'Linux Administration', 'Semester 4'),
('BCA403', 'Web Technology', 'Semester 4'),
('BCA404', 'PHP & MySQL Database', 'Semester 4'),
-- Semester 5
('BCA501', 'Android Development', 'Semester 5'),
('BCA502', 'Cloud Computing', 'Semester 5'),
('BCA503', 'Cyber Security', 'Semester 5'),
('BCA504', 'Project Phase I', 'Semester 5'),
-- Semester 6
('BCA601', 'Machine Learning', 'Semester 6'),
('BCA602', 'Internet of Things', 'Semester 6'),
('BCA603', 'Project & Internship', 'Semester 6'),
('BCA604', 'Seminar & Viva Voce', 'Semester 6')
ON DUPLICATE KEY UPDATE 
  `name` = VALUES(`name`),
  `semester` = VALUES(`semester`);

-- 5. Seed Students Table with high-fidelity student records
INSERT INTO `students` (`id`, `name`, `semester`, `attendance`) VALUES
('BCA-2026-001', 'Midhun Raj', 'Semester 1', 91),
('BCA-2026-002', 'Devika S', 'Semester 1', 78),
('BCA-2026-003', 'Rohan Matthew', 'Semester 2', 85),
('BCA-2026-004', 'Priya Nair', 'Semester 2', 73),
('BCA-2026-005', 'Alen Joseph', 'Semester 3', 82),
('BCA-2026-006', 'Anjali Sharma', 'Semester 3', 88),
('BCA-2026-007', 'Sandra K', 'Semester 4', 74),
('BCA-2026-008', 'Kiran Kumar', 'Semester 4', 92),
('BCA-2026-009', 'Rahul Krishna', 'Semester 5', 68),
('BCA-2026-010', 'Gautham J', 'Semester 5', 62),
('BCA-2026-011', 'Abhiram P', 'Semester 6', 95),
('BCA-2026-012', 'Meera Nair', 'Semester 6', 86)
ON DUPLICATE KEY UPDATE 
  `name` = VALUES(`name`),
  `semester` = VALUES(`semester`),
  `attendance` = VALUES(`attendance`);
