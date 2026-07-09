-- Optional sample data for local development.
-- Password for all seeded accounts is: Password123!
-- (hash below is a real bcrypt hash of that string, cost factor 12)
--
-- Column names are quoted camelCase to match TypeORM's default naming
-- (see the generated CREATE TABLE statements when synchronize runs).

INSERT INTO users (id, "fullName", email, phone, "passwordHash", role, "verificationStatus") VALUES
  -- Students
  ('11111111-1111-1111-1111-111111111111', 'Ayesha Khan', 'ayesha.student@example.com', '03001234567',
   '$2b$12$XMeSfXlYqYf6iemP1MJovuiAEzpz04jscLzp2m/fLsSIAnBmRjbmW', 'student', 'verified'),
  ('11111111-1111-1111-1111-111111111112', 'Hamza Iqbal', 'hamza.student@example.com', '03001234568',
   '$2b$12$XMeSfXlYqYf6iemP1MJovuiAEzpz04jscLzp2m/fLsSIAnBmRjbmW', 'student', 'verified'),
  ('11111111-1111-1111-1111-111111111113', 'Sana Riaz', 'sana.student@example.com', '03001234569',
   '$2b$12$XMeSfXlYqYf6iemP1MJovuiAEzpz04jscLzp2m/fLsSIAnBmRjbmW', 'student', 'verified'),
  ('11111111-1111-1111-1111-111111111114', 'Usman Tariq', 'usman.student@example.com', '03001234570',
   '$2b$12$XMeSfXlYqYf6iemP1MJovuiAEzpz04jscLzp2m/fLsSIAnBmRjbmW', 'student', 'pending'),
  ('11111111-1111-1111-1111-111111111115', 'Fatima Noor', 'fatima.student@example.com', '03001234571',
   '$2b$12$XMeSfXlYqYf6iemP1MJovuiAEzpz04jscLzp2m/fLsSIAnBmRjbmW', 'student', 'verified'),
  ('11111111-1111-1111-1111-111111111116', 'Zeeshan Ahmed', 'zeeshan.student@example.com', '03001234572',
   '$2b$12$XMeSfXlYqYf6iemP1MJovuiAEzpz04jscLzp2m/fLsSIAnBmRjbmW', 'student', 'suspended'),

  -- Managers
  ('22222222-2222-2222-2222-222222222222', 'Bilal Manager', 'bilal.manager@example.com', '03007654321',
   '$2b$12$XMeSfXlYqYf6iemP1MJovuiAEzpz04jscLzp2m/fLsSIAnBmRjbmW', 'manager', 'verified'),
  ('22222222-2222-2222-2222-222222222223', 'Sara Hostel Manager', 'sara.manager@example.com', '03007654322',
   '$2b$12$XMeSfXlYqYf6iemP1MJovuiAEzpz04jscLzp2m/fLsSIAnBmRjbmW', 'manager', 'verified'),
  ('22222222-2222-2222-2222-222222222224', 'Kamran Manager', 'kamran.manager@example.com', '03007654323',
   '$2b$12$XMeSfXlYqYf6iemP1MJovuiAEzpz04jscLzp2m/fLsSIAnBmRjbmW', 'manager', 'pending'),

  -- Admin
  ('33333333-3333-3333-3333-333333333333', 'Site Admin', 'admin@stazy.app', '03009998888',
   '$2b$12$XMeSfXlYqYf6iemP1MJovuiAEzpz04jscLzp2m/fLsSIAnBmRjbmW', 'admin', 'verified')
ON CONFLICT (id) DO NOTHING;

INSERT INTO hostels (id, name, description, city, address, latitude, longitude, "nearestUniversity",
                      "distanceToUniversityKm", amenities, "imageUrls", status, "hasUnreviewedEdits",
                      "rejectionReason", "managerId") VALUES
  ('44444444-4444-4444-4444-444444444444', 'Green Valley Hostel',
   'Clean, secure hostel five minutes from campus with 24/7 security guard.',
   'Abbottabad', 'Mandian Road, Abbottabad', 34.1688, 73.2215, 'Abbottabad UST',
   0.8, ARRAY['wifi','power_backup','laundry'], ARRAY[]::text[], 'active', false,
   NULL, '22222222-2222-2222-2222-222222222222'),

  ('44444444-4444-4444-4444-444444444445', 'Sunrise Boys Hostel',
   'Budget-friendly hostel with home-cooked meals and study rooms.',
   'Abbottabad', 'Supply Bazaar, Abbottabad', 34.1500, 73.2100, 'COMSATS Abbottabad',
   1.5, ARRAY['wifi','mess','laundry'], ARRAY[]::text[], 'active', false,
   NULL, '22222222-2222-2222-2222-222222222222'),

  ('44444444-4444-4444-4444-444444444446', 'Pine View Girls Hostel',
   'Girls-only hostel with CCTV, warden on premises, and generator backup.',
   'Abbottabad', 'Jinnahabad, Abbottabad', 34.1750, 73.2300, 'Abbottabad UST',
   2.0, ARRAY['wifi','power_backup','cctv','warden'], ARRAY[]::text[], 'active', false,
   NULL, '22222222-2222-2222-2222-222222222223'),

  ('44444444-4444-4444-4444-444444444447', 'Mansehra Comfort Inn',
   'Spacious rooms with attached bathrooms near the main campus gate.',
   'Mansehra', 'Shaheed Chowk, Mansehra', 34.3300, 73.1970, 'Hazara University',
   0.5, ARRAY['wifi','power_backup','parking'], ARRAY[]::text[], 'active', false,
   NULL, '22222222-2222-2222-2222-222222222223'),

  ('44444444-4444-4444-4444-444444444448', 'Hazara Students Lodge',
   'Affordable shared rooms, walking distance from Hazara University.',
   'Mansehra', 'University Road, Mansehra', 34.3350, 73.2000, 'Hazara University',
   0.3, ARRAY['wifi','mess'], ARRAY[]::text[], 'pending_verification', false,
   NULL, '22222222-2222-2222-2222-222222222224'),

  ('44444444-4444-4444-4444-444444444449', 'Karakoram Residency',
   'Newly built hostel with modern furnishing and rooftop lounge.',
   'Abbottabad', 'Kashmir Road, Abbottabad', 34.1600, 73.2250, 'Abbottabad UST',
   1.2, ARRAY['wifi','power_backup','laundry','gym'], ARRAY[]::text[], 'pending_verification', false,
   NULL, '22222222-2222-2222-2222-222222222222'),

  ('4444444a-4444-4444-4444-444444444450', 'Old Town Hostel',
   'Listing rejected pending fire-safety compliance documentation.',
   'Abbottabad', 'Circular Road, Abbottabad', 34.1650, 73.2180, 'COMSATS Abbottabad',
   1.8, ARRAY['wifi'], ARRAY[]::text[], 'rejected', false,
   'Missing fire safety certificate; resubmit with updated documents.', '22222222-2222-2222-2222-222222222224'),

  ('4444444a-4444-4444-4444-444444444451', 'Riverside Hostel',
   'Quiet hostel by the river with power backup and daily cleaning.',
   'Mansehra', 'River Road, Mansehra', 34.3280, 73.1950, 'Hazara University',
   1.0, ARRAY['wifi','power_backup'], ARRAY[]::text[], 'active', true,
   NULL, '22222222-2222-2222-2222-222222222223')
ON CONFLICT (id) DO NOTHING;

INSERT INTO rooms (id, "roomType", "pricePerMonth", "totalCapacity", "availableCount", "hostelId") VALUES
  ('55555555-5555-5555-5555-555555555555', 'shared-2', 12000.00, 10, 6, '44444444-4444-4444-4444-444444444444'),
  ('66666666-6666-6666-6666-666666666666', 'single', 20000.00, 4, 2, '44444444-4444-4444-4444-444444444444'),
  ('66666666-6666-6666-6666-666666666667', 'shared-4', 8000.00, 16, 4, '44444444-4444-4444-4444-444444444444'),

  ('66666666-6666-6666-6666-666666666668', 'shared-2', 9000.00, 12, 8, '44444444-4444-4444-4444-444444444445'),
  ('66666666-6666-6666-6666-666666666669', 'shared-4', 6500.00, 20, 10, '44444444-4444-4444-4444-444444444445'),

  ('6666666a-6666-6666-6666-666666666670', 'single', 18000.00, 6, 1, '44444444-4444-4444-4444-444444444446'),
  ('6666666a-6666-6666-6666-666666666671', 'shared-2', 13000.00, 10, 5, '44444444-4444-4444-4444-444444444446'),

  ('6666666a-6666-6666-6666-666666666672', 'single', 15000.00, 5, 3, '44444444-4444-4444-4444-444444444447'),
  ('6666666a-6666-6666-6666-666666666673', 'shared-2', 10000.00, 10, 0, '44444444-4444-4444-4444-444444444447'),

  ('6666666a-6666-6666-6666-666666666674', 'shared-4', 5500.00, 16, 16, '44444444-4444-4444-4444-444444444448'),

  ('6666666a-6666-6666-6666-666666666675', 'single', 25000.00, 4, 4, '44444444-4444-4444-4444-444444444449'),
  ('6666666a-6666-6666-6666-666666666676', 'shared-2', 16000.00, 8, 8, '44444444-4444-4444-4444-444444444449'),

  ('6666666a-6666-6666-6666-666666666677', 'shared-2', 11000.00, 10, 7, '4444444a-4444-4444-4444-444444444451')
ON CONFLICT (id) DO NOTHING;

INSERT INTO bookings (id, status, "moveInDate", "respondByDate", "studentId", "roomId") VALUES
  ('77777777-7777-7777-7777-777777777777', 'approved', '2026-01-15', '2026-01-10T12:00:00Z',
   '11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555'),
  ('77777777-7777-7777-7777-777777777778', 'pending_approval', '2026-08-01', '2026-07-08T12:00:00Z',
   '11111111-1111-1111-1111-111111111112', '66666666-6666-6666-6666-666666666666'),
  ('77777777-7777-7777-7777-777777777779', 'rejected', '2026-02-01', '2026-01-28T12:00:00Z',
   '11111111-1111-1111-1111-111111111113', '66666666-6666-6666-6666-666666666668'),
  ('7777777a-7777-7777-7777-77777777777a', 'cancelled', '2026-03-01', '2026-02-25T12:00:00Z',
   '11111111-1111-1111-1111-111111111115', '6666666a-6666-6666-6666-666666666671'),
  ('7777777a-7777-7777-7777-77777777777b', 'expired', '2026-04-01', '2026-03-28T12:00:00Z',
   '11111111-1111-1111-1111-111111111114', '6666666a-6666-6666-6666-666666666672'),
  ('7777777a-7777-7777-7777-77777777777c', 'approved', '2026-05-01', '2026-04-25T12:00:00Z',
   '11111111-1111-1111-1111-111111111111', '6666666a-6666-6666-6666-666666666677'),
  ('7777777a-7777-7777-7777-77777777777d', 'pending_approval', '2026-09-01', '2026-07-09T12:00:00Z',
   '11111111-1111-1111-1111-111111111116', '66666666-6666-6666-6666-666666666669')
ON CONFLICT (id) DO NOTHING;

INSERT INTO reviews (id, rating, comment, "studentId", "hostelId") VALUES
  ('88888888-8888-8888-8888-888888888888', 5, 'Great location and very responsive manager. Highly recommend!',
   '11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444'),
  ('88888888-8888-8888-8888-888888888889', 4, 'Good value for money, food could be better.',
   '11111111-1111-1111-1111-111111111112', '44444444-4444-4444-4444-444444444445'),
  ('8888888a-8888-8888-8888-88888888888a', 5, 'Felt very safe here, warden checks in regularly.',
   '11111111-1111-1111-1111-111111111113', '44444444-4444-4444-4444-444444444446'),
  ('8888888a-8888-8888-8888-88888888888b', 3, 'Rooms are fine but WiFi drops frequently.',
   '11111111-1111-1111-1111-111111111115', '44444444-4444-4444-4444-444444444447'),
  ('8888888a-8888-8888-8888-88888888888c', 5, 'Close to campus, quiet, and clean. Would book again.',
   '11111111-1111-1111-1111-111111111111', '4444444a-4444-4444-4444-444444444451'),
  ('8888888a-8888-8888-8888-88888888888d', 2, 'Overcrowded shared room, expected more space for the price.',
   '11111111-1111-1111-1111-111111111116', '44444444-4444-4444-4444-444444444444')
ON CONFLICT (id) DO NOTHING;
