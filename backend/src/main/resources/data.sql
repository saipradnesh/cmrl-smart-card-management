-- Seed Stations
INSERT OR IGNORE INTO stations (id, station_code, station_name, line, sequence_number, is_interchange, has_parking, is_active)
VALUES 
    ('11111111-2222-3333-4444-555555555555', 'HMS', 'High Court', 'BLUE_LINE', 1, 0, 0, 1),
    ('99999999-8888-7777-6666-555555555555', 'PKM', 'Puratchi Thalaivar Dr. M.G. Ramachandran Central Metro', 'BLUE_LINE', 2, 1, 0, 1);
