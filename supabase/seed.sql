-- ============================================================================
-- Hotel Reservation System - Seed Data
-- All inserts in FK-safe order
-- ============================================================================

-- 1. hotel_config (1 record)
INSERT INTO hotel_config (id, name, address, city, country, phone, email, check_in_time, check_out_time, tax_rate_pct, currency, cancellation_hours, deposit_pct)
VALUES (
  gen_random_uuid(),
  'Hotel Grand Islamabad',
  '1-A, Constitution Avenue',
  'Islamabad',
  'Pakistan',
  '+92-51-2345678',
  'info@hotelgrand.pk',
  '14:00',
  '11:00',
  16.00,
  'PKR',
  24,
  20.00
);

-- 2. floors (5 floors)
INSERT INTO floors (id, floor_number, floor_label) VALUES
  (gen_random_uuid(), 0, 'Ground Floor'),
  (gen_random_uuid(), 1, '1st Floor'),
  (gen_random_uuid(), 2, '2nd Floor'),
  (gen_random_uuid(), 3, '3rd Floor'),
  (gen_random_uuid(), 4, '4th Floor');

-- 3. room_types (5 types)
INSERT INTO room_types (id, name, description, base_price_per_night, max_adults, max_children, total_area_sqft, bed_type, has_balcony, has_sea_view, amenities) VALUES
  (gen_random_uuid(), 'Standard', 'Comfortable room with essential amenities for budget-conscious travelers', 5000, 2, 1, 250, 'Double', FALSE, FALSE, ARRAY['WiFi','AC','TV']),
  (gen_random_uuid(), 'Deluxe', 'Spacious room with premium furnishings and city views', 8000, 2, 2, 350, 'King', TRUE, FALSE, ARRAY['WiFi','AC','Mini Bar','TV','Safe']),
  (gen_random_uuid(), 'Executive', 'Designed for business travelers with work desk and lounge access', 12000, 2, 1, 400, 'King', TRUE, FALSE, ARRAY['WiFi','AC','Mini Bar','TV','Safe','Work Desk']),
  (gen_random_uuid(), 'Suite', 'Luxurious living and sleeping area with premium amenities', 15000, 3, 2, 550, 'King', TRUE, TRUE, ARRAY['WiFi','AC','Mini Bar','TV','Safe','Jacuzzi','Living Area']),
  (gen_random_uuid(), 'Presidential', 'The ultimate luxury experience with panoramic views and butler service', 25000, 4, 2, 800, 'King', TRUE, TRUE, ARRAY['WiFi','AC','Mini Bar','TV','Safe','Jacuzzi','Living Area','Dining Area','Butler Service']);

-- 4. amenity_catalog (10 items)
INSERT INTO amenity_catalog (id, name, category, price, unit, is_available) VALUES
  (gen_random_uuid(), 'Airport Pickup', 'Transport', 2500, 'per trip', TRUE),
  (gen_random_uuid(), 'Laundry', 'Housekeeping', 500, 'per kg', TRUE),
  (gen_random_uuid(), 'Spa Session', 'Wellness', 3000, 'per session', TRUE),
  (gen_random_uuid(), 'Room Service', 'Food', 0, 'included', TRUE),
  (gen_random_uuid(), 'Extra Bed', 'Room', 1500, 'per night', TRUE),
  (gen_random_uuid(), 'Breakfast', 'Food', 800, 'per person', TRUE),
  (gen_random_uuid(), 'Dinner Buffet', 'Food', 2000, 'per person', TRUE),
  (gen_random_uuid(), 'Parking', 'Transport', 0, 'included', TRUE),
  (gen_random_uuid(), 'Late Checkout', 'Room', 2000, 'per stay', TRUE),
  (gen_random_uuid(), 'Early Check-in', 'Room', 1500, 'per stay', TRUE);

-- 5. rooms (25 rooms, 5 per floor)
DO $$
DECLARE
  v_floor RECORD;
  v_room_type RECORD;
  v_room_types UUID[];
  v_floor_ids UUID[];
  v_idx INT;
  v_room_num INT;
BEGIN
  v_floor_ids := ARRAY(SELECT id FROM floors ORDER BY floor_number);
  v_room_types := ARRAY(SELECT id FROM room_types ORDER BY name);

  FOR i IN 1..5 LOOP
    FOR j IN 1..5 LOOP
      v_room_num := (i-1)*100 + j;
      v_idx := ((i-1)*5 + j - 1) % 5 + 1;

      INSERT INTO rooms (id, room_number, floor_id, room_type_id, status, is_smoking, notes)
      VALUES (
        gen_random_uuid(),
        v_room_num::VARCHAR,
        v_floor_ids[i],
        v_room_types[v_idx],
        CASE
          WHEN i = 4 AND j = 5 THEN 'Maintenance'
          WHEN i = 5 AND j = 1 THEN 'Maintenance'
          WHEN i = 3 AND j = 3 THEN 'Cleaning'
          ELSE 'Available'
        END,
        CASE WHEN j = 1 THEN TRUE ELSE FALSE END,
        NULL
      );
    END LOOP;
  END LOOP;
END $$;

-- 6. pricing_rules (5 rules)
DO $$
DECLARE
  v_rt RECORD;
  v_year INT;
BEGIN
  v_year := EXTRACT(YEAR FROM NOW())::INT;

  FOR v_rt IN SELECT id, name FROM room_types LOOP
    -- Eid +30%
    INSERT INTO pricing_rules (id, room_type_id, rule_name, start_date, end_date, price_per_night, priority)
    VALUES (gen_random_uuid(), v_rt.id, 'Eid Holiday',
      MAKE_DATE(v_year, 6, 15), MAKE_DATE(v_year, 6, 20),
      (SELECT base_price_per_night FROM room_types WHERE id = v_rt.id) * 1.3, 3);

    -- Weekend +15%
    INSERT INTO pricing_rules (id, room_type_id, rule_name, start_date, end_date, price_per_night, priority)
    VALUES (gen_random_uuid(), v_rt.id, 'Weekend Rate',
      MAKE_DATE(v_year, 1, 1), MAKE_DATE(v_year, 12, 31),
      (SELECT base_price_per_night FROM room_types WHERE id = v_rt.id) * 1.15, 1);

    -- Monsoon season -10%
    INSERT INTO pricing_rules (id, room_type_id, rule_name, start_date, end_date, price_per_night, priority)
    VALUES (gen_random_uuid(), v_rt.id, 'Monsoon Discount',
      MAKE_DATE(v_year, 7, 1), MAKE_DATE(v_year, 8, 31),
      (SELECT base_price_per_night FROM room_types WHERE id = v_rt.id) * 0.9, 2);

    -- New Year +40%
    INSERT INTO pricing_rules (id, room_type_id, rule_name, start_date, end_date, price_per_night, priority)
    VALUES (gen_random_uuid(), v_rt.id, 'New Year Premium',
      MAKE_DATE(v_year, 12, 28), MAKE_DATE(v_year+1, 1, 3),
      (SELECT base_price_per_night FROM room_types WHERE id = v_rt.id) * 1.4, 4);

    -- Conference season +20%
    INSERT INTO pricing_rules (id, room_type_id, rule_name, start_date, end_date, price_per_night, priority)
    VALUES (gen_random_uuid(), v_rt.id, 'Conference Season',
      MAKE_DATE(v_year, 3, 10), MAKE_DATE(v_year, 3, 25),
      (SELECT base_price_per_night FROM room_types WHERE id = v_rt.id) * 1.2, 2);
  END LOOP;
END $$;

-- 7. Test users (auth.users + profiles)
-- Helper: Create user with encrypted password
-- Note: In production, these are created via Supabase Auth. For seed, we use the raw SQL pattern.
DO $$
DECLARE
  v_admin_id UUID := gen_random_uuid();
  v_reception_id UUID := gen_random_uuid();
  v_house_id UUID := gen_random_uuid();
  v_guest1_id UUID := gen_random_uuid();
  v_guest2_id UUID := gen_random_uuid();
  v_guest_ids UUID[] := ARRAY[
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()
  ];
  v_manager_id UUID := gen_random_uuid();
  v_reception2_id UUID := gen_random_uuid();
  v_reception3_id UUID := gen_random_uuid();
  v_reception4_id UUID := gen_random_uuid();
  v_house_ids UUID[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_all_ids UUID[];
BEGIN
  -- Delete any auto-created profiles from previous runs to avoid conflicts
  v_all_ids := v_guest_ids || ARRAY[v_admin_id, v_reception_id, v_reception2_id, v_house_id, v_manager_id, v_guest1_id, v_guest2_id];
  DELETE FROM profiles WHERE id = ANY(v_all_ids);

  -- Admin
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, raw_user_meta_data)
  VALUES (v_admin_id, 'admin@hotel.pk', crypt('Admin@12345', gen_salt('bf')), NOW(), 'authenticated', '{"full_name":"Admin User"}');
  INSERT INTO profiles (id, full_name, phone, role, is_active) VALUES (v_admin_id, 'Admin User', '+92-300-1111111', 'admin', TRUE)
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, role = EXCLUDED.role;

  -- Receptionist 1
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, raw_user_meta_data)
  VALUES (v_reception_id, 'reception@hotel.pk', crypt('Staff@12345', gen_salt('bf')), NOW(), 'authenticated', '{"full_name":"Fatima Khan"}');
  INSERT INTO profiles (id, full_name, phone, role, is_active) VALUES (v_reception_id, 'Fatima Khan', '+92-300-2222222', 'receptionist', TRUE)
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, role = EXCLUDED.role;

  -- Receptionist 2
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, raw_user_meta_data)
  VALUES (v_reception2_id, 'reception2@hotel.pk', crypt('Staff@12345', gen_salt('bf')), NOW(), 'authenticated', '{"full_name":"Ahmed Ali"}');
  INSERT INTO profiles (id, full_name, phone, role, is_active) VALUES (v_reception2_id, 'Ahmed Ali', '+92-300-2222223', 'receptionist', TRUE)
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, role = EXCLUDED.role;

  -- Receptionist 3
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, raw_user_meta_data)
  VALUES (v_reception3_id, 'hooruladdan1@gmail.com', crypt('Staff@12345', gen_salt('bf')), NOW(), 'authenticated', '{"full_name":"Hoor Ul Addan"}');
  INSERT INTO profiles (id, full_name, phone, role, is_active) VALUES (v_reception3_id, 'Hoor Ul Addan', '+92-300-2222224', 'receptionist', TRUE)
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, role = EXCLUDED.role;

  -- Receptionist 4
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, raw_user_meta_data)
  VALUES (v_reception4_id, 'hoor@gmail.com', crypt('Staff@12345', gen_salt('bf')), NOW(), 'authenticated', '{"full_name":"Hoor"}');
  INSERT INTO profiles (id, full_name, phone, role, is_active) VALUES (v_reception4_id, 'Hoor', '+92-300-2222225', 'receptionist', TRUE)
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, role = EXCLUDED.role;

  -- Housekeeping 1
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, raw_user_meta_data)
  VALUES (v_house_id, 'house@hotel.pk', crypt('Staff@12345', gen_salt('bf')), NOW(), 'authenticated', '{"full_name":"Zara Mahmood"}');
  INSERT INTO profiles (id, full_name, phone, role, is_active) VALUES (v_house_id, 'Zara Mahmood', '+92-300-3333333', 'housekeeping', TRUE)
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, role = EXCLUDED.role;

  -- Remaining housekeeping staff
  FOR i IN 1..4 LOOP
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, raw_user_meta_data)
    VALUES (v_house_ids[i], CONCAT('housekeeping', i, '@hotel.pk'), crypt('Staff@12345', gen_salt('bf')), NOW(), 'authenticated', CONCAT('{"full_name":"House Staff ', i, '"}')::JSONB);
    INSERT INTO profiles (id, full_name, phone, role, is_active)
    VALUES (v_house_ids[i], CONCAT('Housekeeping Staff ', i), CONCAT('+92-300-33333', i), 'housekeeping', TRUE)
    ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, role = EXCLUDED.role;
  END LOOP;

  -- Manager
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, raw_user_meta_data)
  VALUES (v_manager_id, 'manager@hotel.pk', crypt('Staff@12345', gen_salt('bf')), NOW(), 'authenticated', '{"full_name":"Usman Chaudhry"}');
  INSERT INTO profiles (id, full_name, phone, role, is_active) VALUES (v_manager_id, 'Usman Chaudhry', '+92-300-4444444', 'admin', TRUE)
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, role = EXCLUDED.role;

  -- Guest 1 (has history + upcoming)
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, raw_user_meta_data)
  VALUES (v_guest1_id, 'guest1@test.pk', crypt('Guest@12345', gen_salt('bf')), NOW(), 'authenticated', '{"full_name":"Ali Raza"}');
  INSERT INTO profiles (id, full_name, phone, nationality, passport_or_cnic, gender, address, role, loyalty_points)
  VALUES (v_guest1_id, 'Ali Raza', '+92-321-1234567', 'Pakistani', '42201-1234567-8', 'Male', 'House 12, Street 5, Gulberg, Lahore', 'guest', 150)
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, role = EXCLUDED.role;

  -- Guest 2 (has unpaid invoice)
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, raw_user_meta_data)
  VALUES (v_guest2_id, 'guest2@test.pk', crypt('Guest@12345', gen_salt('bf')), NOW(), 'authenticated', '{"full_name":"Sana Tariq"}');
  INSERT INTO profiles (id, full_name, phone, nationality, passport_or_cnic, gender, address, role, loyalty_points)
  VALUES (v_guest2_id, 'Sana Tariq', '+92-322-7654321', 'Pakistani', '35201-7654321-8', 'Female', 'Flat 7, Block C, DHA, Karachi', 'guest', 80)
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, role = EXCLUDED.role;

  -- 15 additional guests with Pakistani names
  FOR i IN 1..15 LOOP
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, raw_user_meta_data)
    VALUES (v_guest_ids[i], CONCAT('guest', 100+i, '@test.pk'), crypt('Guest@12345', gen_salt('bf')), NOW(), 'authenticated', CONCAT('{"full_name":"Guest ', 100+i, '"}')::JSONB);
  END LOOP;

  INSERT INTO profiles (id, full_name, phone, nationality, passport_or_cnic, gender, address, role, loyalty_points)
  VALUES
    (v_guest_ids[1], 'Hassan Iqbal', '+92-333-1112222', 'Pakistani', '42101-1111111-1', 'Male', 'Gulshan-e-Maymar, Karachi', 'guest', 200),
    (v_guest_ids[2], 'Ayesha Malik', '+92-333-2223333', 'Pakistani', '35202-2222222-2', 'Female', 'F-7/4, Islamabad', 'guest', 50),
    (v_guest_ids[3], 'Bilal Ahmed', '+92-334-3334444', 'Pakistani', '61101-3333333-3', 'Male', 'Model Town, Lahore', 'guest', 0),
    (v_guest_ids[4], 'Dr. Farah Noor', '+92-335-4445555', 'Pakistani', '42102-4444444-4', 'Female', 'Clifton, Karachi', 'guest', 320),
    (v_guest_ids[5], 'Kamran Shafi', '+92-336-5556666', 'Pakistani', '35203-5555555-5', 'Male', 'G-9/1, Islamabad', 'guest', 90),
    (v_guest_ids[6], 'Nadia Hussain', '+92-337-6667777', 'Pakistani', '42103-6666666-6', 'Female', 'Defence, Lahore', 'guest', 410),
    (v_guest_ids[7], 'Omar Farooq', '+92-338-7778888', 'Pakistani', '35204-7777777-7', 'Male', 'Blue Area, Islamabad', 'guest', 25),
    (v_guest_ids[8], 'Saima Javed', '+92-339-8889999', 'Pakistani', '42104-8888888-8', 'Female', 'Saddar, Rawalpindi', 'guest', 175),
    (v_guest_ids[9], 'Tariq Mehmood', '+92-340-9990000', 'Pakistani', '61102-9999999-9', 'Male', 'Faisal Town, Lahore', 'guest', 0),
    (v_guest_ids[10], 'Rabia Anjum', '+92-341-1113333', 'Pakistani', '35205-1010101-0', 'Female', 'University Town, Peshawar', 'guest', 60),
    (v_guest_ids[11], 'John Smith', '+44-7700-900123', 'British', 'PA-123456', 'Male', '12 Baker Street, London', 'guest', 500),
    (v_guest_ids[12], 'Chen Wei', '+86-138-00112233', 'Chinese', 'E12345678', 'Male', 'Beijing, China', 'guest', 250),
    (v_guest_ids[13], 'Sarah Johnson', '+1-555-010203', 'American', 'AB1234567', 'Female', 'New York, USA', 'guest', 180),
    (v_guest_ids[14], 'Asif Rahim', '+92-342-2224444', 'Pakistani', '42105-1212121-2', 'Male', 'Gulberg, Lahore', 'guest', 0),
    (v_guest_ids[15], 'Mariam Batool', '+92-343-3335555', 'Pakistani', '35206-1313131-3', 'Female', 'Satellite Town, Rawalpindi', 'guest', 30)
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, role = EXCLUDED.role;
END $$;

-- 8. reservations & invoices (using a DO block for complexity)
DO $$
DECLARE
  v_rooms RECORD;
  v_guest RECORD;
  v_res_id UUID;
  v_inv_id UUID;
  v_check_in DATE;
  v_check_out DATE;
  v_status TEXT;
  v_base_price NUMERIC;
  v_nights INT;
  v_total NUMERIC;
  v_source TEXT;
  v_inv_status TEXT;
  v_paid NUMERIC;
  v_pay_method TEXT;
  v_reception_id UUID;
  v_now DATE := CURRENT_DATE;
  v_profiles UUID[] := ARRAY(SELECT id FROM profiles WHERE role = 'guest');
  v_room_data RECORD;
  v_guest_idx INT;
  v_room_rec RECORD;
  v_adults INT;
  v_children INT;
  v_price NUMERIC;
  v_tax_rate NUMERIC := 0.16;
BEGIN
  SELECT id INTO v_reception_id FROM profiles WHERE role = 'receptionist' LIMIT 1;

  -- Past 6 months of reservations
  FOR i IN 1..35 LOOP
    v_guest_idx := ((i-1) % array_length(v_profiles, 1)) + 1;
    SELECT id, full_name INTO v_guest FROM profiles WHERE id = v_profiles[v_guest_idx];

    SELECT r.id, r.room_number, rt.base_price_per_night, rt.name INTO v_room_rec
    FROM rooms r JOIN room_types rt ON r.room_type_id = rt.id
    ORDER BY RANDOM() LIMIT 1;

    v_check_in := v_now - (i * 7 + (i % 10))::INT;
    v_nights := 1 + (i % 4);
    v_check_out := v_check_in + v_nights;
    v_adults := 1 + (i % 2);
    v_children := CASE WHEN i % 3 = 0 THEN 1 ELSE 0 END;

    v_status := CASE
      WHEN i <= 5 THEN 'Checked Out'
      WHEN i <= 10 THEN 'Checked Out'
      WHEN i <= 15 THEN 'Checked Out'
      WHEN i <= 20 THEN 'Checked Out'
      WHEN i <= 25 THEN 'Checked Out'
      WHEN i <= 30 THEN 'Checked Out'
      WHEN i = 31 THEN 'Checked In'
      WHEN i = 32 THEN 'Checked In'
      WHEN i = 33 THEN 'Checked In'
      WHEN i = 34 THEN 'Confirmed'
      ELSE 'Cancelled'
    END;

    v_source := CASE (i % 4)
      WHEN 0 THEN 'Website' WHEN 1 THEN 'Walk-in' WHEN 2 THEN 'Phone' ELSE 'OTA' END;

    v_price := v_room_rec.base_price_per_night * v_nights;
    v_total := ROUND(v_price * (1 + v_tax_rate), 2);

    INSERT INTO reservations (id, reservation_code, guest_id, room_id, check_in_date, check_out_date, adults, children, status, booking_source, created_by)
    VALUES (
      gen_random_uuid(),
      CONCAT('HRS-', EXTRACT(YEAR FROM v_check_in)::TEXT, '-', LPAD(i::TEXT, 5, '0')),
      v_guest.id,
      v_room_rec.id,
      v_check_in, v_check_out,
      v_adults, v_children,
      v_status, v_source,
      v_reception_id
    )
    RETURNING id INTO v_res_id;

    -- Invoice
    v_inv_status := CASE
      WHEN v_status IN ('Checked Out','Cancelled') THEN 'Paid'
      WHEN v_status = 'Checked In' THEN 'Partially Paid'
      ELSE 'Issued'
    END;

    v_paid := CASE
      WHEN v_inv_status = 'Paid' THEN v_total
      WHEN v_inv_status = 'Partially Paid' THEN ROUND(v_total * 0.2, 2)
      ELSE 0
    END;

    INSERT INTO invoices (id, invoice_number, reservation_id, guest_id, issue_date, due_date, room_charges, amenity_charges, tax_amount, total_amount, paid_amount, balance_due, status, created_by)
    VALUES (
      gen_random_uuid(),
      CONCAT('INV-', EXTRACT(YEAR FROM v_check_in)::TEXT, '-', LPAD(i::TEXT, 5, '0')),
      v_res_id,
      v_guest.id,
      v_check_in,
      v_check_out + 7,
      v_price, 0,
      ROUND(v_price * v_tax_rate, 2),
      v_total,
      v_paid,
      v_total - v_paid,
      v_inv_status,
      v_reception_id
    )
    RETURNING id INTO v_inv_id;

    -- Invoice line items
    INSERT INTO invoice_line_items (id, invoice_id, item_type, description, quantity, unit_price)
    VALUES (gen_random_uuid(), v_inv_id, 'Room Charge', CONCAT(v_room_rec.name, ' x ', v_nights, ' nights'), v_nights, v_room_rec.base_price_per_night);

    INSERT INTO invoice_line_items (id, invoice_id, item_type, description, quantity, unit_price)
    VALUES (gen_random_uuid(), v_inv_id, 'Tax', CONCAT('Sales Tax @ ', (v_tax_rate*100)::INT, '%'), 1, ROUND(v_price * v_tax_rate, 2));

    -- Add amenity for some
    IF i % 3 = 0 THEN
      INSERT INTO invoice_line_items (id, invoice_id, item_type, description, quantity, unit_price)
      VALUES (gen_random_uuid(), v_inv_id, 'Amenity', 'Breakfast', v_adults + v_children, 800);
    END IF;

    -- Payment
    IF v_paid > 0 THEN
      INSERT INTO payments (id, invoice_id, reservation_id, amount, payment_method, received_by, notes)
      VALUES (gen_random_uuid(), v_inv_id, v_res_id, v_paid, CASE (i % 3) WHEN 0 THEN 'Cash' WHEN 1 THEN 'Card' ELSE 'Online' END, v_reception_id, 'Payment for reservation ' || v_res_id);
    END IF;
  END LOOP;

  -- Additional: 5 current check-ins (confirmed status, check-in today or earlier)
  FOR i IN 1..5 LOOP
    SELECT r.id, r.room_number, rt.base_price_per_night, rt.name INTO v_room_rec
    FROM rooms r JOIN room_types rt ON r.room_type_id = rt.id
    WHERE r.status = 'Available'
    ORDER BY RANDOM() LIMIT 1;

    SELECT id INTO v_guest FROM profiles WHERE role = 'guest' ORDER BY RANDOM() LIMIT 1;

    v_check_in := v_now - (i-1);
    v_nights := 2 + (i % 2);
    v_check_out := v_check_in + v_nights;
    v_price := v_room_rec.base_price_per_night * v_nights;
    v_total := ROUND(v_price * (1 + v_tax_rate), 2);

    INSERT INTO reservations (id, reservation_code, guest_id, room_id, check_in_date, check_out_date, adults, children, status, booking_source, created_by)
    VALUES (
      gen_random_uuid(),
      CONCAT('HRS-', EXTRACT(YEAR FROM v_check_in)::TEXT, '-C', LPAD(i::TEXT, 4, '0')),
      v_guest.id, v_room_rec.id,
      v_check_in, v_check_out,
      2, 0,
      'Checked In', 'Website', v_reception_id
    ) RETURNING id INTO v_res_id;

    UPDATE rooms SET status = 'Occupied' WHERE id = v_room_rec.id;

    INSERT INTO invoices (id, invoice_number, reservation_id, guest_id, room_charges, tax_amount, total_amount, paid_amount, balance_due, status, created_by)
    VALUES (
      gen_random_uuid(),
      CONCAT('INV-', EXTRACT(YEAR FROM v_check_in)::TEXT, '-C', LPAD(i::TEXT, 4, '0')),
      v_res_id, v_guest.id, v_price,
      ROUND(v_price * v_tax_rate, 2), v_total,
      ROUND(v_total * 0.2, 2), ROUND(v_total * 0.8, 2),
      'Partially Paid', v_reception_id
    ) RETURNING id INTO v_inv_id;

    INSERT INTO invoice_line_items (id, invoice_id, item_type, description, quantity, unit_price)
    VALUES (gen_random_uuid(), v_inv_id, 'Room Charge', CONCAT(v_room_rec.name, ' x ', v_nights, ' nights'), v_nights, v_room_rec.base_price_per_night);

    INSERT INTO invoice_line_items (id, invoice_id, item_type, description, quantity, unit_price)
    VALUES (gen_random_uuid(), v_inv_id, 'Tax', 'Sales Tax', 1, ROUND(v_price * v_tax_rate, 2));

    INSERT INTO payments (id, invoice_id, reservation_id, amount, payment_method, notes)
    VALUES (gen_random_uuid(), v_inv_id, v_res_id, ROUND(v_total * 0.2, 2), 'Online', 'Online deposit payment');
  END LOOP;

  -- 5 upcoming confirmed reservations
  FOR i IN 1..5 LOOP
    SELECT r.id, r.room_number, rt.base_price_per_night, rt.name INTO v_room_rec
    FROM rooms r JOIN room_types rt ON r.room_type_id = rt.id
    WHERE r.status = 'Available'
    ORDER BY RANDOM() LIMIT 1;

    SELECT id INTO v_guest FROM profiles WHERE role = 'guest' ORDER BY RANDOM() LIMIT 1;

    v_check_in := v_now + (i + 2);
    v_nights := 1 + (i % 3);
    v_check_out := v_check_in + v_nights;
    v_price := v_room_rec.base_price_per_night * v_nights;
    v_total := ROUND(v_price * (1 + v_tax_rate), 2);

    INSERT INTO reservations (id, reservation_code, guest_id, room_id, check_in_date, check_out_date, adults, children, status, booking_source, created_by)
    VALUES (
      gen_random_uuid(),
      CONCAT('HRS-', EXTRACT(YEAR FROM v_check_in)::TEXT, '-U', LPAD(i::TEXT, 4, '0')),
      v_guest.id, v_room_rec.id,
      v_check_in, v_check_out,
      2, CASE WHEN i % 2 = 0 THEN 1 ELSE 0 END,
      'Confirmed', 'Website', v_guest.id
    ) RETURNING id INTO v_res_id;

    INSERT INTO invoices (id, invoice_number, reservation_id, guest_id, room_charges, tax_amount, total_amount, paid_amount, balance_due, status, created_by)
    VALUES (
      gen_random_uuid(),
      CONCAT('INV-', EXTRACT(YEAR FROM v_check_in)::TEXT, '-U', LPAD(i::TEXT, 4, '0')),
      v_res_id, v_guest.id, v_price,
      ROUND(v_price * v_tax_rate, 2), v_total, 0, v_total, 'Issued', v_reception_id
    ) RETURNING id INTO v_inv_id;

    INSERT INTO invoice_line_items (id, invoice_id, item_type, description, quantity, unit_price)
    VALUES (gen_random_uuid(), v_inv_id, 'Room Charge', CONCAT(v_room_rec.name, ' x ', v_nights, ' nights'), v_nights, v_room_rec.base_price_per_night);

    INSERT INTO invoice_line_items (id, invoice_id, item_type, description, quantity, unit_price)
    VALUES (gen_random_uuid(), v_inv_id, 'Tax', 'Sales Tax', 1, ROUND(v_price * v_tax_rate, 2));
  END LOOP;
END $$;

-- 9. reservation_amenities (30 records)
DO $$
DECLARE
  v_rec RECORD;
  v_amenity_ids UUID[] := ARRAY(SELECT id FROM amenity_catalog WHERE name IN ('Breakfast', 'Spa Session', 'Airport Pickup', 'Extra Bed', 'Dinner Buffet'));
  v_counter INT := 0;
BEGIN
  FOR v_rec IN SELECT id FROM reservations ORDER BY RANDOM() LIMIT 30 LOOP
    v_counter := v_counter + 1;
    INSERT INTO reservation_amenities (id, reservation_id, amenity_id, quantity, status)
    VALUES (
      gen_random_uuid(),
      v_rec.id,
      v_amenity_ids[(v_counter % 5) + 1],
      1,
      CASE (v_counter % 3) WHEN 0 THEN 'Delivered' WHEN 1 THEN 'Confirmed' ELSE 'Requested' END
    );
  END LOOP;
END $$;

-- 10. housekeeping_tasks (20 records)
DO $$
DECLARE
  v_room RECORD;
  v_house_staff UUID[] := ARRAY(SELECT id FROM profiles WHERE role = 'housekeeping');
  v_staff_idx INT;
  v_now DATE := CURRENT_DATE;
BEGIN
  -- 5 tasks due today
  FOR i IN 1..5 LOOP
    SELECT id INTO v_room FROM rooms ORDER BY RANDOM() LIMIT 1;
    v_staff_idx := ((i-1) % array_length(v_house_staff, 1)) + 1;

    INSERT INTO housekeeping_tasks (id, room_id, assigned_to, task_type, priority, status, scheduled_date, created_by)
    VALUES (gen_random_uuid(), v_room.id, v_house_staff[v_staff_idx],
      CASE (i % 3) WHEN 0 THEN 'Daily Clean' WHEN 1 THEN 'Checkout Clean' ELSE 'Deep Clean' END,
      CASE (i % 2) WHEN 0 THEN 'Normal' ELSE 'High' END,
      'Pending', v_now, v_house_staff[v_staff_idx]);
  END LOOP;

  -- 10 past tasks (completed)
  FOR i IN 1..10 LOOP
    SELECT id INTO v_room FROM rooms ORDER BY RANDOM() LIMIT 1;
    v_staff_idx := ((i-1) % array_length(v_house_staff, 1)) + 1;

    INSERT INTO housekeeping_tasks (id, room_id, assigned_to, task_type, priority, status, scheduled_date, started_at, completed_at, created_by)
    VALUES (gen_random_uuid(), v_room.id, v_house_staff[v_staff_idx], 'Daily Clean', 'Normal', 'Done',
      v_now - i, v_now - i + INTERVAL '2 hours', v_now - i + INTERVAL '3 hours', v_house_staff[v_staff_idx]);
  END LOOP;

  -- 5 future tasks
  FOR i IN 1..5 LOOP
    SELECT id INTO v_room FROM rooms ORDER BY RANDOM() LIMIT 1;
    v_staff_idx := ((i-1) % array_length(v_house_staff, 1)) + 1;

    INSERT INTO housekeeping_tasks (id, room_id, assigned_to, task_type, priority, status, scheduled_date, created_by)
    VALUES (gen_random_uuid(), v_room.id, v_house_staff[v_staff_idx],
      CASE (i % 2) WHEN 0 THEN 'Inspection' ELSE 'Maintenance' END,
      'Low', 'Pending', v_now + i, v_house_staff[v_staff_idx]);
  END LOOP;
END $$;

-- 11. maintenance_requests (10 records)
DO $$
DECLARE
  v_categories TEXT[] := ARRAY['Plumbing', 'Electrical', 'AC', 'Furniture', 'Plumbing'];
  v_priorities TEXT[] := ARRAY['Normal', 'High', 'Urgent', 'Low', 'Normal'];
  v_statuses TEXT[] := ARRAY['Open', 'In Progress', 'Resolved', 'Closed', 'Open'];
  v_room_id UUID;
  v_guest_id UUID;
  v_admin_id UUID;
BEGIN
  SELECT id INTO v_admin_id FROM profiles WHERE role = 'admin' LIMIT 1;
  SELECT id INTO v_guest_id FROM profiles WHERE role = 'guest' LIMIT 1;

  FOR i IN 1..10 LOOP
    SELECT id INTO v_room_id FROM rooms ORDER BY RANDOM() LIMIT 1;

    INSERT INTO maintenance_requests (id, room_id, reported_by, assigned_to, title, description, category, priority, status, resolution_notes)
    VALUES (
      gen_random_uuid(),
      CASE WHEN i % 4 = 0 THEN NULL ELSE v_room_id END,
      CASE WHEN i % 2 = 0 THEN v_admin_id ELSE v_guest_id END,
      CASE WHEN i % 3 = 0 THEN v_admin_id ELSE NULL END,
      CONCAT('Issue #', i, ': ', CASE v_categories[(i % 5) + 1] WHEN 'Plumbing' THEN 'Leaking faucet' WHEN 'Electrical' THEN 'Power outlet not working' WHEN 'AC' THEN 'AC not cooling' WHEN 'Furniture' THEN 'Broken chair' ELSE 'General issue' END),
      CONCAT('Detailed description for maintenance issue number ', i),
      v_categories[(i % 5) + 1],
      v_priorities[(i % 5) + 1],
      v_statuses[(i % 5) + 1],
      CASE WHEN v_statuses[(i % 5) + 1] IN ('Resolved','Closed') THEN 'Fixed and verified by technician' ELSE NULL END
    );
  END LOOP;
END $$;

-- 12. reviews (15 records)
DO $$
DECLARE
  v_res RECORD;
  v_idx INT := 0;
BEGIN
  FOR v_res IN
    SELECT res.id AS res_id, res.guest_id
    FROM reservations res
    WHERE res.status = 'Checked Out'
    ORDER BY RANDOM() LIMIT 15
  LOOP
    v_idx := v_idx + 1;

    INSERT INTO reviews (id, reservation_id, guest_id, overall_rating, cleanliness_rating, service_rating, location_rating, comment, is_published)
    VALUES (
      gen_random_uuid(),
      v_res.res_id, v_res.guest_id,
      3 + (v_idx % 3),
      3 + (v_idx % 2),
      3 + ((v_idx + 1) % 3),
      4,
      CASE (v_idx % 4)
        WHEN 0 THEN 'Excellent stay! Very comfortable and clean.'
        WHEN 1 THEN 'Good hotel with great service. Would recommend.'
        WHEN 2 THEN 'Decent experience. Room was clean but AC was noisy.'
        ELSE 'Amazing hospitality! The staff went above and beyond.'
      END,
      v_idx > 5
    );
  END LOOP;
END $$;


