-- ============================================================
-- MediCore SuperAdmin / Multi-Tenant Migration
-- Run: mysql -u root -p hms < superadmin_migration.sql
-- ============================================================
USE hms;

-- ── SuperAdmins ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS SuperAdmins (
    SuperAdminId  INT AUTO_INCREMENT PRIMARY KEY,
    Name          VARCHAR(100) NOT NULL,
    Email         VARCHAR(150) NOT NULL UNIQUE,
    Password      VARCHAR(255) NOT NULL,
    CreatedAt     DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- TODO: upgrade to bcrypt hashing in a future release
INSERT INTO SuperAdmins (Name, Email, Password)
SELECT 'SuperAdmin', 'nu.haider139@gmail.com', 'noman123'
WHERE NOT EXISTS (SELECT 1 FROM SuperAdmins WHERE Email = 'nu.haider139@gmail.com');

-- ── Hospitals ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Hospitals (
    HospitalId            INT AUTO_INCREMENT PRIMARY KEY,
    Name                  VARCHAR(200) NOT NULL,
    Address               VARCHAR(500),
    City                  VARCHAR(100),
    Country               VARCHAR(100) DEFAULT 'Pakistan',
    Phone                 VARCHAR(30),
    Email                 VARCHAR(150),
    LicenseNumber         VARCHAR(100) UNIQUE,
    BedCapacity           INT,
    HospitalType          ENUM('Public','Private','NGO','Teaching') DEFAULT 'Private',
    Status                ENUM('Active','Suspended','Pending') DEFAULT 'Active',
    LogoUrl               VARCHAR(500),
    CreatedAt             DATETIME DEFAULT CURRENT_TIMESTAMP,
    CreatedBySuperAdmin   TINYINT(1) DEFAULT 0
);

INSERT INTO Hospitals (Name, Address, City, Country, Status, CreatedBySuperAdmin, LicenseNumber)
SELECT 'MediCore Default Hospital', 'Main Campus', 'Karachi', 'Pakistan', 'Active', 1, 'DEFAULT-LICENSE-001'
WHERE NOT EXISTS (SELECT 1 FROM Hospitals WHERE HospitalId = 1);

-- ── HospitalRequests ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS HospitalRequests (
    RequestId         INT AUTO_INCREMENT PRIMARY KEY,
    HospitalName      VARCHAR(200) NOT NULL,
    Address           VARCHAR(500),
    City              VARCHAR(100),
    Country           VARCHAR(100) DEFAULT 'Pakistan',
    Phone             VARCHAR(30),
    RequesterEmail    VARCHAR(150) NOT NULL,
    RequesterName     VARCHAR(100) NOT NULL,
    RequesterCNIC     VARCHAR(20) NOT NULL,
    LicenseNumber     VARCHAR(100) NOT NULL,
    HospitalType      ENUM('Public','Private','NGO','Teaching') DEFAULT 'Private',
    BedCapacity       INT,
    YearsOperating    INT,
    Justification     TEXT,
    Status            ENUM('Pending','Approved','Rejected') DEFAULT 'Pending',
    RejectionReason   TEXT,
    ReviewedBy        INT,
    ReviewedAt        DATETIME,
    SubmittedAt       DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ReviewedBy) REFERENCES SuperAdmins(SuperAdminId) ON DELETE SET NULL
);

-- ── HospitalAdmins ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS HospitalAdmins (
    Id          INT AUTO_INCREMENT PRIMARY KEY,
    HospitalId  INT NOT NULL,
    AdminId     INT NOT NULL,
    AssignedAt  DATETIME DEFAULT CURRENT_TIMESTAMP,
    AssignedBy  INT,
    FOREIGN KEY (HospitalId) REFERENCES Hospitals(HospitalId) ON DELETE CASCADE,
    FOREIGN KEY (AdminId)    REFERENCES Admins(AdminId) ON DELETE CASCADE,
    FOREIGN KEY (AssignedBy) REFERENCES SuperAdmins(SuperAdminId) ON DELETE SET NULL,
    UNIQUE KEY uq_hospital_admin (HospitalId, AdminId)
);

-- ── Add HospitalId to existing tables ────────────────────────
SET @tables = 'Doctors,Patients,Appointments,Medicines,Admins,Pharmacists,Receptionists,Revenue,PatientHistory';
-- Doctors
SET @s = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Doctors' AND COLUMN_NAME='HospitalId')=0,'ALTER TABLE Doctors ADD COLUMN HospitalId INT NULL','SELECT 1'));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
-- Patients
SET @s = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Patients' AND COLUMN_NAME='HospitalId')=0,'ALTER TABLE Patients ADD COLUMN HospitalId INT NULL','SELECT 1'));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
-- Appointments
SET @s = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Appointments' AND COLUMN_NAME='HospitalId')=0,'ALTER TABLE Appointments ADD COLUMN HospitalId INT NULL','SELECT 1'));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
-- Medicines
SET @s = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Medicines' AND COLUMN_NAME='HospitalId')=0,'ALTER TABLE Medicines ADD COLUMN HospitalId INT NULL','SELECT 1'));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
-- Admins
SET @s = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Admins' AND COLUMN_NAME='HospitalId')=0,'ALTER TABLE Admins ADD COLUMN HospitalId INT NULL','SELECT 1'));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
-- Pharmacists
SET @s = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Pharmacists' AND COLUMN_NAME='HospitalId')=0,'ALTER TABLE Pharmacists ADD COLUMN HospitalId INT NULL','SELECT 1'));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
-- Receptionists
SET @s = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Receptionists' AND COLUMN_NAME='HospitalId')=0,'ALTER TABLE Receptionists ADD COLUMN HospitalId INT NULL','SELECT 1'));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
-- Revenue
SET @s = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Revenue' AND COLUMN_NAME='HospitalId')=0,'ALTER TABLE Revenue ADD COLUMN HospitalId INT NULL','SELECT 1'));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
-- PatientHistory
SET @s = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='PatientHistory' AND COLUMN_NAME='HospitalId')=0,'ALTER TABLE PatientHistory ADD COLUMN HospitalId INT NULL','SELECT 1'));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- Backfill existing rows to default hospital
UPDATE Doctors        SET HospitalId = 1 WHERE HospitalId IS NULL;
UPDATE Patients       SET HospitalId = 1 WHERE HospitalId IS NULL;
UPDATE Appointments   SET HospitalId = 1 WHERE HospitalId IS NULL;
UPDATE Medicines      SET HospitalId = 1 WHERE HospitalId IS NULL;
UPDATE Admins         SET HospitalId = 1 WHERE HospitalId IS NULL;
UPDATE Pharmacists    SET HospitalId = 1 WHERE HospitalId IS NULL;
UPDATE Receptionists  SET HospitalId = 1 WHERE HospitalId IS NULL;
UPDATE Revenue        SET HospitalId = 1 WHERE HospitalId IS NULL;
UPDATE PatientHistory SET HospitalId = 1 WHERE HospitalId IS NULL;

-- ── Platform Analytics View ──────────────────────────────────
CREATE OR REPLACE VIEW PlatformStats AS
SELECT
    h.HospitalId,
    h.Name AS HospitalName,
    h.City,
    h.Status,
    h.HospitalType,
    COUNT(DISTINCT d.DoctorId) AS DoctorCount,
    COUNT(DISTINCT p.PatientId) AS PatientCount,
    COUNT(DISTINCT a.AppointmentId) AS AppointmentCount,
    COALESCE(SUM(r.Amount), 0) AS TotalRevenue
FROM Hospitals h
LEFT JOIN Doctors d ON d.HospitalId = h.HospitalId
LEFT JOIN Patients p ON p.HospitalId = h.HospitalId
LEFT JOIN Appointments a ON a.HospitalId = h.HospitalId
LEFT JOIN Revenue r ON r.HospitalId = h.HospitalId
GROUP BY h.HospitalId, h.Name, h.City, h.Status, h.HospitalType;
