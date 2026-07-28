-- ============================================================
-- V4 — Seed: CMRL Green Line Stations (Wimco Nagar ↔ St. Thomas Mount)
-- ============================================================

INSERT INTO stations (station_code, station_name, station_name_tamil, line, sequence_number, is_interchange, zone, is_active)
VALUES
    ('WNC', 'Wimco Nagar',            'விம்கோ நகர்',              'GREEN_LINE', 1,  FALSE, 'A', TRUE),
    ('NNM', 'Wimco Nagar Depot',      'விம்கோ நகர் டிப்போ',      'GREEN_LINE', 2,  FALSE, 'A', TRUE),
    ('TRP', 'Thiruvottiyur Theradi',  'திருவொட்டியூர் தேரடி',    'GREEN_LINE', 3,  FALSE, 'A', TRUE),
    ('KDP', 'Kaladipet',              'களடிப்பேட்',                'GREEN_LINE', 4,  FALSE, 'A', TRUE),
    ('TGT', 'Tollgate',               'டோல்கேட்',                 'GREEN_LINE', 5,  FALSE, 'A', TRUE),
    ('PDR', 'Perambur',               'பெரம்பூர்',                'GREEN_LINE', 6,  FALSE, 'B', TRUE),
    ('VYP', 'Vyasarpadi Jeeva',       'வியாசர்பாடி ஜீவா',        'GREEN_LINE', 7,  FALSE, 'B', TRUE),
    ('IVN', 'Idumbavanam',            'இடும்பாவனம்',              'GREEN_LINE', 8,  FALSE, 'B', TRUE),
    ('KOL', 'Kolathur',               'கொளத்தூர்',                'GREEN_LINE', 9,  FALSE, 'B', TRUE),
    ('MNI', 'Manali New Town',        'மணலி புதுநகர்',            'GREEN_LINE', 10, FALSE, 'B', TRUE),
    ('VLV', 'Vellavedu',              'வெள்ளவேடு',               'GREEN_LINE', 11, FALSE, 'B', TRUE),
    ('PMB', 'Pattabiram East',        'பட்டாபிராம் கிழக்கு',     'GREEN_LINE', 12, FALSE, 'C', TRUE),
    ('PMW', 'Pattabiram Military Camp', 'பட்டாபிராம் இராணுவ முகாம்', 'GREEN_LINE', 13, FALSE, 'C', TRUE),
    ('CBM', 'Cent. Mfg Depot',        'மத்திய உற்பத்தி கிடங்கு', 'GREEN_LINE', 14, FALSE, 'C', TRUE),
    ('PRV', 'Porur',                  'போரூர்',                   'GREEN_LINE', 15, FALSE, 'C', TRUE),
    ('KDP2','Koundampalayam',         'கவுண்டம்பாளையம்',          'GREEN_LINE', 16, FALSE, 'C', TRUE),
    ('CMB', 'Chromepet',              'குரோம்பேட்',               'GREEN_LINE', 17, FALSE, 'D', TRUE),
    ('PLV', 'Pallavaram',             'பல்லாவரம்',                'GREEN_LINE', 18, FALSE, 'D', TRUE),
    ('PMU', 'Pammal',                 'பாம்மல்',                  'GREEN_LINE', 19, FALSE, 'D', TRUE),
    ('STM', 'St. Thomas Mount',       'புனித தோமாஸ் மலை',        'GREEN_LINE', 20, TRUE,  'D', TRUE);

-- Update Blue Line interchange flags for consistent is_active
UPDATE stations SET is_active = TRUE WHERE line = 'BLUE_LINE';
