CREATE DATABASE IF NOT EXISTS employee_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS attendance_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

GRANT ALL PRIVILEGES ON employee_db.* TO 'root'@'%';
GRANT ALL PRIVILEGES ON attendance_db.* TO 'root'@'%';
FLUSH PRIVILEGES;