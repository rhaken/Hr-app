-- CreateTable
CREATE TABLE `wfh_attendances` (
    `id` CHAR(36) NOT NULL,
    `employee_id` CHAR(36) NOT NULL,
    `employee_name_snapshot` VARCHAR(120) NOT NULL,
    `department_snapshot` VARCHAR(100) NULL,
    `attendance_date` DATE NOT NULL,
    `recorded_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `attendance_type` ENUM('CHECK_IN', 'CHECK_OUT', 'WFH_LOG') NOT NULL DEFAULT 'WFH_LOG',
    `notes` TEXT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_wfh_employee_id`(`employee_id`),
    INDEX `idx_wfh_emp_date`(`employee_id`, `attendance_date`),
    INDEX `idx_wfh_attendance_date`(`attendance_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `attendance_photos` (
    `id` CHAR(36) NOT NULL,
    `attendance_id` CHAR(36) NOT NULL,
    `file_path` VARCHAR(500) NOT NULL,
    `file_url` VARCHAR(500) NOT NULL,
    `mime_type` VARCHAR(64) NOT NULL,
    `file_size_bytes` INTEGER UNSIGNED NOT NULL,
    `uploaded_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_photos_attendance_id`(`attendance_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `attendance_photos` ADD CONSTRAINT `attendance_photos_attendance_id_fkey` FOREIGN KEY (`attendance_id`) REFERENCES `wfh_attendances`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
