-- ============================================================
-- Script SQL pour Note App Next.js (Prisma -> MySQL)
-- Importer dans phpMyAdmin
-- ============================================================

-- Créer la base de données (modifier le nom si nécessaire)
CREATE DATABASE IF NOT EXISTS `note_app_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `note_app_db`;

-- ============================================================
-- Table: auth_user  (model User)
-- ============================================================
CREATE TABLE IF NOT EXISTS `auth_user` (
  `id`           INT           NOT NULL AUTO_INCREMENT,
  `password`     VARCHAR(128)  NOT NULL,
  `last_login`   DATETIME(3)   NULL,
  `is_superuser` TINYINT(1)    NOT NULL DEFAULT 0,
  `username`     VARCHAR(150)  NOT NULL,
  `first_name`   VARCHAR(150)  NOT NULL DEFAULT '',
  `last_name`    VARCHAR(150)  NOT NULL DEFAULT '',
  `email`        VARCHAR(254)  NOT NULL DEFAULT '',
  `is_staff`     TINYINT(1)    NOT NULL DEFAULT 0,
  `is_active`    TINYINT(1)    NOT NULL DEFAULT 1,
  `date_joined`  DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_user_username_key` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: notes_app_note  (model Note)
-- ============================================================
CREATE TABLE IF NOT EXISTS `notes_app_note` (
  `id`                INT          NOT NULL AUTO_INCREMENT,
  `title`             VARCHAR(200) NOT NULL,
  `content`           LONGTEXT     NOT NULL,
  `date_creation`     DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `date_modification` DATETIME(3)  NOT NULL,
  `owner_id`          INT          NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `notes_app_note_owner_id_idx` (`owner_id`),
  CONSTRAINT `notes_app_note_owner_id_fkey`
    FOREIGN KEY (`owner_id`) REFERENCES `auth_user` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: notes_app_comment  (model Comment)
-- ============================================================
CREATE TABLE IF NOT EXISTS `notes_app_comment` (
  `id`               INT         NOT NULL AUTO_INCREMENT,
  `content`          LONGTEXT    NOT NULL,
  `date_commentaire` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `note_id`          INT         NOT NULL,
  `author_id`        INT         NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `notes_app_comment_note_id_idx`   (`note_id`),
  INDEX `notes_app_comment_author_id_idx` (`author_id`),
  CONSTRAINT `notes_app_comment_note_id_fkey`
    FOREIGN KEY (`note_id`) REFERENCES `notes_app_note` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `notes_app_comment_author_id_fkey`
    FOREIGN KEY (`author_id`) REFERENCES `auth_user` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: notes_app_version  (model Version)
-- ============================================================
CREATE TABLE IF NOT EXISTS `notes_app_version` (
  `id`           INT         NOT NULL AUTO_INCREMENT,
  `content`      LONGTEXT    NOT NULL,
  `date_version` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `note_id`      INT         NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `notes_app_version_note_id_idx` (`note_id`),
  CONSTRAINT `notes_app_version_note_id_fkey`
    FOREIGN KEY (`note_id`) REFERENCES `notes_app_note` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: notes_app_tag  (model Tag)
-- ============================================================
CREATE TABLE IF NOT EXISTS `notes_app_tag` (
  `id`   INT         NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: notes_app_notetag  (model NoteTag)
-- ============================================================
CREATE TABLE IF NOT EXISTS `notes_app_notetag` (
  `id`      INT NOT NULL AUTO_INCREMENT,
  `note_id` INT NOT NULL,
  `tag_id`  INT NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `notes_app_notetag_note_id_tag_id_key` (`note_id`, `tag_id`),
  INDEX `notes_app_notetag_note_id_idx` (`note_id`),
  INDEX `notes_app_notetag_tag_id_idx`  (`tag_id`),
  CONSTRAINT `notes_app_notetag_note_id_fkey`
    FOREIGN KEY (`note_id`) REFERENCES `notes_app_note` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `notes_app_notetag_tag_id_fkey`
    FOREIGN KEY (`tag_id`) REFERENCES `notes_app_tag` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: notes_app_folder  (model Folder)
-- ============================================================
CREATE TABLE IF NOT EXISTS `notes_app_folder` (
  `id`       INT          NOT NULL AUTO_INCREMENT,
  `name`     VARCHAR(100) NOT NULL,
  `owner_id` INT          NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `notes_app_folder_owner_id_idx` (`owner_id`),
  CONSTRAINT `notes_app_folder_owner_id_fkey`
    FOREIGN KEY (`owner_id`) REFERENCES `auth_user` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: notes_app_note_folders  (model NoteFolder)
-- ============================================================
CREATE TABLE IF NOT EXISTS `notes_app_note_folders` (
  `id`        INT NOT NULL AUTO_INCREMENT,
  `note_id`   INT NOT NULL,
  `folder_id` INT NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `notes_app_note_folders_note_id_folder_id_key` (`note_id`, `folder_id`),
  INDEX `notes_app_note_folders_note_id_idx`   (`note_id`),
  INDEX `notes_app_note_folders_folder_id_idx` (`folder_id`),
  CONSTRAINT `notes_app_note_folders_note_id_fkey`
    FOREIGN KEY (`note_id`) REFERENCES `notes_app_note` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `notes_app_note_folders_folder_id_fkey`
    FOREIGN KEY (`folder_id`) REFERENCES `notes_app_folder` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: notes_app_sharing  (model Sharing)
-- ============================================================
CREATE TABLE IF NOT EXISTS `notes_app_sharing` (
  `id`         INT          NOT NULL AUTO_INCREMENT,
  `permission` VARCHAR(1)   NOT NULL,
  `note_id`    INT          NOT NULL,
  `user_id`    INT          NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `notes_app_sharing_note_id_idx` (`note_id`),
  INDEX `notes_app_sharing_user_id_idx` (`user_id`),
  CONSTRAINT `notes_app_sharing_note_id_fkey`
    FOREIGN KEY (`note_id`) REFERENCES `notes_app_note` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `notes_app_sharing_user_id_fkey`
    FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: notes_app_notification  (model Notification)
-- ============================================================
CREATE TABLE IF NOT EXISTS `notes_app_notification` (
  `id`      INT          NOT NULL AUTO_INCREMENT,
  `message` VARCHAR(255) NOT NULL,
  `read`    TINYINT(1)   NOT NULL DEFAULT 0,
  `date`    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `user_id` INT          NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `notes_app_notification_user_id_idx` (`user_id`),
  CONSTRAINT `notes_app_notification_user_id_fkey`
    FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: notes_app_profile  (model Profile)
-- ============================================================
CREATE TABLE IF NOT EXISTS `notes_app_profile` (
  `id`      INT          NOT NULL AUTO_INCREMENT,
  `bio`     LONGTEXT     NOT NULL DEFAULT '',
  `photo`   VARCHAR(100) NOT NULL DEFAULT '',
  `user_id` INT          NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `notes_app_profile_user_id_key` (`user_id`),
  CONSTRAINT `notes_app_profile_user_id_fkey`
    FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table _prisma_migrations (gérée par Prisma automatiquement)
-- (optionnel - créée automatiquement lors de prisma migrate)
-- ============================================================
CREATE TABLE IF NOT EXISTS `_prisma_migrations` (
  `id`                   VARCHAR(36)  NOT NULL,
  `checksum`             VARCHAR(64)  NOT NULL,
  `finished_at`          DATETIME(3)  NULL,
  `migration_name`       VARCHAR(255) NOT NULL,
  `logs`                 TEXT         NULL,
  `rolled_back_at`       DATETIME(3)  NULL,
  `started_at`           DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count`  INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Données de test (optionnel) - 1 utilisateur admin
-- mot de passe : "admin123" (haché bcrypt)
-- ============================================================
-- INSERT INTO `auth_user`
--   (`password`, `is_superuser`, `username`, `first_name`, `last_name`, `email`, `is_staff`, `is_active`)
-- VALUES
--   ('$2b$12$ExampleHashedPasswordHere', 1, 'admin', 'Admin', 'User', 'admin@example.com', 1, 1);

-- ============================================================
-- FIN DU SCRIPT
-- ============================================================
SELECT 'Base de données créée avec succès !' AS message;
