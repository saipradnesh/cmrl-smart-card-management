-- ============================================================
-- V2 — Seed: CMRL Blue Line Stations (Washermenpet ↔ Airport)
-- ============================================================

INSERT INTO stations (station_code, station_name, station_name_tamil, line, sequence_number, is_interchange, zone)
VALUES
    ('WMP', 'Washermenpet',       'வாஷர்மேன்பேட்',       'BLUE_LINE', 1,  FALSE, 'A'),
    ('SJP', 'Sir Theagaraya College', 'சர் தியாகராய கல்லூரி', 'BLUE_LINE', 2,  FALSE, 'A'),
    ('KOT', 'Korrukupet',         'கொற்றைக்குப்பம்',     'BLUE_LINE', 3,  FALSE, 'A'),
    ('VPR', 'Vinayagapuram',      'விநாயகபுரம்',          'BLUE_LINE', 4,  FALSE, 'A'),
    ('WLR', 'Wimco Nagar Depot',  'விம்கோ நகர் டிப்போ',  'BLUE_LINE', 5,  FALSE, 'A'),
    ('TJP', 'Tiruvottiyur',       'திருவொட்டியூர்',       'BLUE_LINE', 6,  FALSE, 'A'),
    ('PCH', 'Parthiban',          'பார்த்தீபன்',          'BLUE_LINE', 7,  FALSE, 'A'),
    ('KAS', 'Kaladipet',          'களடிப்பேட்',           'BLUE_LINE', 8,  FALSE, 'A'),
    ('TLK', 'Tollgate',           'டோல்கேட்',             'BLUE_LINE', 9,  FALSE, 'A'),
    ('PDS', 'Perambur',           'பெரம்பூர்',            'BLUE_LINE', 10, FALSE, 'B'),
    ('VYL', 'Vyasarpadi Jeeva',   'வியாசர்பாடி ஜீவா',    'BLUE_LINE', 11, FALSE, 'B'),
    ('IDP', 'Idol Nagar',         'சிலை நகர்',            'BLUE_LINE', 12, FALSE, 'B'),
    ('KPN', 'Kolathur',           'கொளத்தூர்',            'BLUE_LINE', 13, FALSE, 'B'),
    ('MHP', 'Mannadi',            'மண்ணடி',               'BLUE_LINE', 14, FALSE, 'B'),
    ('HMS', 'High Court',         'உயர்நீதிமன்றம்',       'BLUE_LINE', 15, TRUE,  'B'),
    ('GOV', 'Government Estate',  'அரசு எஸ்டேட்',         'BLUE_LINE', 16, FALSE, 'B'),
    ('LBD', 'LIC',                'எல்ஐசி',               'BLUE_LINE', 17, FALSE, 'B'),
    ('EGM', 'Egmore',             'எழும்பூர்',            'BLUE_LINE', 18, FALSE, 'C'),
    ('NEP', 'Nehru Park',         'நேரு பூங்கா',          'BLUE_LINE', 19, FALSE, 'C'),
    ('KHT', 'Kilpauk Medical College', 'கிள்பாக் மருத்துவக் கல்லூரி', 'BLUE_LINE', 20, FALSE, 'C'),
    ('SHP', 'Shenoy Nagar',       'ஷேணாய் நகர்',          'BLUE_LINE', 21, FALSE, 'C'),
    ('ANN', 'Anna Nagar East',    'அண்ணா நகர் கிழக்கு',  'BLUE_LINE', 22, FALSE, 'C'),
    ('ANW', 'Anna Nagar Tower',   'அண்ணா நகர் கோபுரம்',  'BLUE_LINE', 23, FALSE, 'C'),
    ('PKM', 'Puratchi Thalaivar Dr. MGR Central', 'புரட்சி தலைவர் டாக்டர் எம்ஜிஆர் மத்திய', 'BLUE_LINE', 24, TRUE,  'C'),
    ('AIR', 'Chennai International Airport', 'சென்னை பன்னாட்டு விமான நிலையம்', 'BLUE_LINE', 25, FALSE, 'D');
