-- ============================================================
-- HMS Full Migration — MySQL 8.0 compatible
-- Adds ALL missing columns to bring tables up to date
-- ============================================================
USE hms;

-- ── Appointments: add Notes ───────────────────────────────
SET @s = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Appointments' AND COLUMN_NAME='Notes') = 0,
  'ALTER TABLE Appointments ADD COLUMN Notes TEXT NULL',
  'SELECT 1'
));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ── Appointments: add Fee ─────────────────────────────────
SET @s = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Appointments' AND COLUMN_NAME='Fee') = 0,
  'ALTER TABLE Appointments ADD COLUMN Fee DECIMAL(10,2) NOT NULL DEFAULT 0.00',
  'SELECT 1'
));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ── Appointments: set Status default ─────────────────────
ALTER TABLE Appointments MODIFY COLUMN Status VARCHAR(50) NOT NULL DEFAULT 'Pending';

-- ── Doctors: add ConsultationFee (already done, guard anyway) ──
SET @s = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Doctors' AND COLUMN_NAME='ConsultationFee') = 0,
  'ALTER TABLE Doctors ADD COLUMN ConsultationFee DECIMAL(10,2) NOT NULL DEFAULT 100.00',
  'SELECT 1'
));
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- ── Verify final structure ────────────────────────────────
SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('Appointments','Doctors')
ORDER BY TABLE_NAME, ORDINAL_POSITION;
