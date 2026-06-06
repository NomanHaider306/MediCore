-- ============================================================
-- SuperAdmin / Multi-tenant tables — see superadmin_migration.sql
-- Run: mysql -u root -p hms < superadmin_migration.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS hms;
USE hms;

-- ── Doctors ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Doctors (
    DoctorId   INT          AUTO_INCREMENT PRIMARY KEY,
    Name       VARCHAR(100) NOT NULL,
    Email      VARCHAR(150) NOT NULL UNIQUE,
    Password   VARCHAR(255) NOT NULL,
    Specialty  VARCHAR(100) NOT NULL,
    Timings    VARCHAR(200) NOT NULL
);

-- ── Patients ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Patients (
    PatientId  INT          AUTO_INCREMENT PRIMARY KEY,
    Name       VARCHAR(100) NOT NULL,
    Email      VARCHAR(150) NOT NULL UNIQUE,
    Password   VARCHAR(255) NOT NULL,
    Phone      VARCHAR(20)
);

-- ── Admins ───────────────────────────────────────────────────
-- Credentials are predefined; only one admin row is needed.
CREATE TABLE IF NOT EXISTS Admins (
    AdminId   INT          AUTO_INCREMENT PRIMARY KEY,
    Name      VARCHAR(100) NOT NULL,
    Password  VARCHAR(255) NOT NULL
);

INSERT INTO Admins (Name, Password)
SELECT 'Admin', 'Admin123'
WHERE NOT EXISTS (SELECT 1 FROM Admins WHERE Name = 'Admin');

-- ── Pharmacists ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Pharmacists (
    PharmacistId  INT          AUTO_INCREMENT PRIMARY KEY,
    Name          VARCHAR(100) NOT NULL,
    Email         VARCHAR(150) NOT NULL UNIQUE,
    Password      VARCHAR(255) NOT NULL
);

-- ── Receptionists ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Receptionists (
    ReceptionistId  INT          AUTO_INCREMENT PRIMARY KEY,
    Name            VARCHAR(100) NOT NULL,
    Email           VARCHAR(150) NOT NULL UNIQUE,
    Password        VARCHAR(255) NOT NULL
);

-- ── Appointments ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Appointments (
    AppointmentId  INT          AUTO_INCREMENT PRIMARY KEY,
    DoctorId       INT          NOT NULL,
    PatientId      INT,
    PatientName    VARCHAR(100) NOT NULL,
    Date           DATETIME     NOT NULL,
    Status         VARCHAR(50)  NOT NULL DEFAULT 'Pending',
    Notes          TEXT,
    Fee            DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    FOREIGN KEY (DoctorId)  REFERENCES Doctors(DoctorId)  ON DELETE CASCADE,
    FOREIGN KEY (PatientId) REFERENCES Patients(PatientId) ON DELETE SET NULL
);

-- ── Medicines ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Medicines (
    MedicineId   INT           AUTO_INCREMENT PRIMARY KEY,
    Name         VARCHAR(150)  NOT NULL,
    Quantity     INT           NOT NULL DEFAULT 0,
    Price        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    ExpiryDate   DATE          NOT NULL
);

-- ── Patient History ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS PatientHistory (
    HistoryId     INT  AUTO_INCREMENT PRIMARY KEY,
    PatientId     INT  NOT NULL,
    DoctorId      INT  NOT NULL,
    Date          DATETIME NOT NULL,
    Diagnosis     TEXT,
    Prescription  TEXT,
    FOREIGN KEY (PatientId) REFERENCES Patients(PatientId) ON DELETE CASCADE,
    FOREIGN KEY (DoctorId)  REFERENCES Doctors(DoctorId)   ON DELETE CASCADE
);

-- ── Revenue ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Revenue (
    RevenueId      INT           AUTO_INCREMENT PRIMARY KEY,
    AppointmentId  INT           NOT NULL,
    Amount         DECIMAL(10,2) NOT NULL,
    Date           DATE          NOT NULL,
    FOREIGN KEY (AppointmentId) REFERENCES Appointments(AppointmentId) ON DELETE CASCADE
);
