CREATE DATABASE IF NOT EXISTS gym_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'gymuser'@'localhost' IDENTIFIED BY 'gympassword';
GRANT ALL PRIVILEGES ON gym_management.* TO 'gymuser'@'localhost';
FLUSH PRIVILEGES;
SELECT 'Database setup complete!' as status;
