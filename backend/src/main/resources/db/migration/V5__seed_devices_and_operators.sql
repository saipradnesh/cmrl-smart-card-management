-- ============================================================
-- V5 — Seed: TOM Devices and Default Operators (Demo / Dev only)
-- ============================================================

-- ============================================================
-- Devices: one TOM per key station
-- ============================================================
INSERT INTO devices (
    device_code, serial_number, device_type,
    station_id, device_status, manufacturer,
    model_number, firmware_version, software_version,
    installation_date, is_active
)
SELECT
    'TOM-' || s.station_code || '-01',
    'SN-TOM-' || s.station_code || '-2024-001',
    'TOM',
    s.id,
    'ONLINE',
    'Thales Group',
    'TOM-X500',
    '3.2.1',
    '2.1.0',
    '2024-01-15',
    TRUE          -- note: is_active lives on Station, not Device — included for clarity
FROM stations s
WHERE s.is_active = TRUE
  AND s.line = 'BLUE_LINE'
ON CONFLICT (device_code) DO NOTHING;

-- ============================================================
-- AFC Gates: entry + exit at interchange stations
-- ============================================================
INSERT INTO devices (
    device_code, serial_number, device_type,
    station_id, device_status, manufacturer,
    model_number, firmware_version, software_version,
    installation_date
)
SELECT
    'AFC-' || s.station_code || '-' || gate_num::TEXT,
    'SN-AFC-' || s.station_code || '-2024-' || LPAD(gate_num::TEXT, 3, '0'),
    'AFC_GATE',
    s.id,
    'ONLINE',
    'Cubic Transportation Systems',
    'AFC-G300',
    '4.0.2',
    '3.0.1',
    '2024-01-15'
FROM stations s
CROSS JOIN generate_series(1, 4) AS gate_num
WHERE s.is_interchange = TRUE
ON CONFLICT (device_code) DO NOTHING;

-- ============================================================
-- Update operators with real station IDs (after stations exist)
-- Assign seed operators to high court station
-- ============================================================
UPDATE operators
SET assigned_station_id = (SELECT id FROM stations WHERE station_code = 'HMS' LIMIT 1)
WHERE username IN ('supervisor', 'operator1')
  AND assigned_station_id IS NULL;

UPDATE operators
SET assigned_station_id = (SELECT id FROM stations WHERE station_code = 'PKM' LIMIT 1)
WHERE username = 'operator2'
  AND assigned_station_id IS NULL;
