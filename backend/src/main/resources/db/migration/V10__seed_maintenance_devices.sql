-- ============================================================
-- V9 — Seed: TOM Peripheral Devices for HMS Station
-- ============================================================

INSERT INTO devices (
    device_code, serial_number, device_type,
    station_id, device_status, manufacturer,
    model_number, firmware_version, software_version,
    installation_date
)
VALUES
  (
    'CR-HMS-01', 
    'SN-CR-HMS-001', 
    'CARD_READER', 
    (SELECT id FROM stations WHERE station_code = 'HMS' LIMIT 1), 
    'ONLINE', 
    'NXP Semiconductors', 
    'PDU-C500', 
    '1.0.0', 
    '1.0.0', 
    '2024-01-15'
  ),
  (
    'QR-HMS-01', 
    'SN-QR-HMS-001', 
    'QR_SCANNER', 
    (SELECT id FROM stations WHERE station_code = 'HMS' LIMIT 1), 
    'ONLINE', 
    'Honeywell', 
    'QR-H200', 
    '1.0.0', 
    '1.0.0', 
    '2024-01-15'
  ),
  (
    'PR-HMS-01', 
    'SN-PR-HMS-001', 
    'PRINTER', 
    (SELECT id FROM stations WHERE station_code = 'HMS' LIMIT 1), 
    'ONLINE', 
    'Epson', 
    'PRT-T88', 
    '2.0.1', 
    '1.0.0', 
    '2024-01-15'
  ),
  (
    'EDC-HMS-01', 
    'SN-EDC-HMS-001', 
    'EDC', 
    (SELECT id FROM stations WHERE station_code = 'HMS' LIMIT 1), 
    'ONLINE', 
    'Verifone', 
    'EDC-V400', 
    '1.5.0', 
    '2.0.0', 
    '2024-01-15'
  )
ON CONFLICT (device_code) DO NOTHING;
