-- ============================================================================
-- Hotel Reservation System - Complete Database Schema
-- Migration 001: Schema, Triggers, RPCs, RLS Policies
-- ============================================================================

-- 0. Cleanup (idempotent re-run support)
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS maintenance_requests CASCADE;
DROP TABLE IF EXISTS housekeeping_tasks CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS invoice_line_items CASCADE;
DROP TABLE IF EXISTS invoices CASCADE;
DROP TABLE IF EXISTS reservation_amenities CASCADE;
DROP TABLE IF EXISTS pricing_rules CASCADE;
DROP TABLE IF EXISTS reservations CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;
DROP TABLE IF EXISTS amenity_catalog CASCADE;
DROP TABLE IF EXISTS room_types CASCADE;
DROP TABLE IF EXISTS floors CASCADE;
DROP TABLE IF EXISTS hotel_config CASCADE;

-- Drop standalone functions (not cascade-dropped by tables)
DO $$ BEGIN
  DROP FUNCTION IF EXISTS update_updated_at() CASCADE;
  DROP FUNCTION IF EXISTS sync_room_status() CASCADE;
  DROP FUNCTION IF EXISTS create_checkout_clean_task() CASCADE;
  DROP FUNCTION IF EXISTS recompute_invoice() CASCADE;
  DROP FUNCTION IF EXISTS sync_invoice_payment() CASCADE;
  DROP FUNCTION IF EXISTS write_audit_log() CASCADE;
  DROP FUNCTION IF EXISTS create_profile_on_signup() CASCADE;
  DROP FUNCTION IF EXISTS check_room_availability() CASCADE;
  DROP FUNCTION IF EXISTS calculate_reservation_price() CASCADE;
  DROP FUNCTION IF EXISTS generate_reservation_code() CASCADE;
  DROP FUNCTION IF EXISTS get_occupancy_report() CASCADE;
  DROP FUNCTION IF EXISTS get_revenue_report() CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- 0. Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Trigger: auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 1. REFERENCE / CONFIG TABLES
-- ============================================================================

-- A. hotel_config
CREATE TABLE hotel_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  country TEXT,
  phone TEXT,
  email TEXT,
  check_in_time TIME DEFAULT '14:00',
  check_out_time TIME DEFAULT '11:00',
  tax_rate_pct NUMERIC(5,2) DEFAULT 16.00,
  currency VARCHAR(3) DEFAULT 'PKR',
  cancellation_hours INT DEFAULT 24,
  deposit_pct NUMERIC(5,2) DEFAULT 20.00,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_hotel_config_updated_at
  BEFORE UPDATE ON hotel_config
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE hotel_config ENABLE ROW LEVEL SECURITY;

-- B. floors
CREATE TABLE floors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  floor_number INT NOT NULL UNIQUE,
  floor_label TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_floors_updated_at
  BEFORE UPDATE ON floors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE floors ENABLE ROW LEVEL SECURITY;

-- C. room_types
CREATE TABLE room_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  base_price_per_night NUMERIC(12,2) NOT NULL,
  max_adults INT NOT NULL DEFAULT 2,
  max_children INT DEFAULT 2,
  total_area_sqft INT,
  bed_type TEXT,
  has_balcony BOOLEAN DEFAULT FALSE,
  has_sea_view BOOLEAN DEFAULT FALSE,
  amenities TEXT[],
  images TEXT[],
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_room_types_updated_at
  BEFORE UPDATE ON room_types
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE room_types ENABLE ROW LEVEL SECURITY;

-- D. amenity_catalog
CREATE TABLE amenity_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT,
  price NUMERIC(10,2) DEFAULT 0,
  unit TEXT,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_amenity_catalog_updated_at
  BEFORE UPDATE ON amenity_catalog
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE amenity_catalog ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 2. CORE TABLES
-- ============================================================================

-- E. rooms
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number VARCHAR(10) NOT NULL UNIQUE,
  floor_id UUID NOT NULL REFERENCES floors(id),
  room_type_id UUID NOT NULL REFERENCES room_types(id),
  status TEXT CHECK (status IN ('Available','Occupied','Maintenance','Cleaning','Out of Order')) DEFAULT 'Available',
  is_smoking BOOLEAN DEFAULT FALSE,
  notes TEXT,
  last_cleaned_at TIMESTAMPTZ,
  last_cleaned_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_rooms_updated_at
  BEFORE UPDATE ON rooms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

-- F. profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone VARCHAR(20),
  nationality TEXT,
  passport_or_cnic TEXT,
  dob DATE,
  gender TEXT CHECK (gender IN ('Male','Female','Other')),
  address TEXT,
  role TEXT CHECK (role IN ('guest','receptionist','admin','housekeeping')) DEFAULT 'guest',
  is_active BOOLEAN DEFAULT TRUE,
  avatar_url TEXT,
  loyalty_points INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- G. reservations
CREATE TABLE reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_code VARCHAR(16) UNIQUE NOT NULL,
  guest_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  CHECK (check_out_date > check_in_date),
  adults INT NOT NULL DEFAULT 1,
  children INT DEFAULT 0,
  status TEXT CHECK (status IN ('Pending','Confirmed','Checked In','Checked Out','Cancelled','No Show')) DEFAULT 'Pending',
  booking_source TEXT CHECK (booking_source IN ('Website','Walk-in','Phone','OTA')) DEFAULT 'Website',
  special_requests TEXT,
  cancellation_reason TEXT,
  cancelled_at TIMESTAMPTZ,
  cancelled_by UUID REFERENCES profiles(id),
  created_by UUID REFERENCES profiles(id),
  total_nights INT GENERATED ALWAYS AS (check_out_date - check_in_date) STORED,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_reservations_updated_at
  BEFORE UPDATE ON reservations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;

-- H. reservation_amenities (M:N)
CREATE TABLE reservation_amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  amenity_id UUID NOT NULL REFERENCES amenity_catalog(id),
  quantity INT DEFAULT 1,
  scheduled_date DATE,
  status TEXT CHECK (status IN ('Requested','Confirmed','Delivered','Cancelled')) DEFAULT 'Requested',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE reservation_amenities ENABLE ROW LEVEL SECURITY;

-- I. pricing_rules
CREATE TABLE pricing_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_type_id UUID NOT NULL REFERENCES room_types(id),
  rule_name TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  price_per_night NUMERIC(12,2) NOT NULL,
  CHECK (end_date >= start_date),
  priority INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_pricing_rules_updated_at
  BEFORE UPDATE ON pricing_rules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE pricing_rules ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 3. BILLING TABLES
-- ============================================================================

-- J. invoices
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number VARCHAR(20) UNIQUE NOT NULL,
  reservation_id UUID NOT NULL REFERENCES reservations(id) ON DELETE RESTRICT,
  guest_id UUID NOT NULL REFERENCES profiles(id),
  issue_date TIMESTAMPTZ DEFAULT NOW(),
  due_date DATE,
  room_charges NUMERIC(12,2) DEFAULT 0,
  amenity_charges NUMERIC(12,2) DEFAULT 0,
  discount_amount NUMERIC(12,2) DEFAULT 0,
  discount_reason TEXT,
  tax_amount NUMERIC(12,2) DEFAULT 0,
  total_amount NUMERIC(12,2) DEFAULT 0,
  paid_amount NUMERIC(12,2) DEFAULT 0,
  balance_due NUMERIC(12,2) DEFAULT 0,
  status TEXT CHECK (status IN ('Draft','Issued','Partially Paid','Paid','Overdue','Void')) DEFAULT 'Draft',
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- K. invoice_line_items
CREATE TABLE invoice_line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  item_type TEXT CHECK (item_type IN ('Room Charge','Amenity','Tax','Discount','Penalty','Other')) NOT NULL,
  description TEXT NOT NULL,
  quantity NUMERIC(8,2) NOT NULL DEFAULT 1,
  unit_price NUMERIC(12,2) NOT NULL,
  total NUMERIC(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE invoice_line_items ENABLE ROW LEVEL SECURITY;

-- L. payments
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE RESTRICT,
  reservation_id UUID REFERENCES reservations(id),
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  payment_method TEXT CHECK (payment_method IN ('Cash','Card','Online','Stripe','Bank Transfer')) NOT NULL,
  stripe_payment_intent_id TEXT UNIQUE,
  stripe_status TEXT,
  payment_date TIMESTAMPTZ DEFAULT NOW(),
  received_by UUID REFERENCES profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 4. HOUSEKEEPING & OPERATIONS TABLES
-- ============================================================================

-- M. housekeeping_tasks
CREATE TABLE housekeeping_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id),
  assigned_to UUID REFERENCES profiles(id),
  task_type TEXT CHECK (task_type IN ('Checkout Clean','Daily Clean','Deep Clean','Inspection','Maintenance')) NOT NULL,
  priority TEXT CHECK (priority IN ('Low','Normal','High','Urgent')) DEFAULT 'Normal',
  status TEXT CHECK (status IN ('Pending','In Progress','Done','Skipped')) DEFAULT 'Pending',
  scheduled_date DATE NOT NULL,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_housekeeping_tasks_updated_at
  BEFORE UPDATE ON housekeeping_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE housekeeping_tasks ENABLE ROW LEVEL SECURITY;

-- N. maintenance_requests
CREATE TABLE maintenance_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id),
  reported_by UUID REFERENCES profiles(id),
  assigned_to UUID REFERENCES profiles(id),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  priority TEXT CHECK (priority IN ('Low','Normal','High','Urgent')) DEFAULT 'Normal',
  status TEXT CHECK (status IN ('Open','In Progress','Resolved','Closed')) DEFAULT 'Open',
  resolved_at TIMESTAMPTZ,
  resolution_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_maintenance_requests_updated_at
  BEFORE UPDATE ON maintenance_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE maintenance_requests ENABLE ROW LEVEL SECURITY;

-- O. reviews
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL REFERENCES reservations(id) UNIQUE,
  guest_id UUID NOT NULL REFERENCES profiles(id),
  overall_rating INT CHECK (overall_rating BETWEEN 1 AND 5) NOT NULL,
  cleanliness_rating INT CHECK (cleanliness_rating BETWEEN 1 AND 5),
  service_rating INT CHECK (service_rating BETWEEN 1 AND 5),
  location_rating INT CHECK (location_rating BETWEEN 1 AND 5),
  comment TEXT,
  is_published BOOLEAN DEFAULT FALSE,
  admin_response TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- P. notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT CHECK (type IN ('Booking','Payment','Housekeeping','Maintenance','System','Reminder')),
  is_read BOOLEAN DEFAULT FALSE,
  action_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Q. audit_logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address TEXT,
  user_agent TEXT,
  performed_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 5. FOREIGN KEY FIXUPS (for deferred references)
-- ============================================================================

ALTER TABLE rooms ADD CONSTRAINT fk_rooms_last_cleaned_by
  FOREIGN KEY (last_cleaned_by) REFERENCES profiles(id);

-- ============================================================================
-- 6. DATABASE TRIGGERS (Business Logic)
-- ============================================================================

-- Trigger 1: Room status sync on reservation status change
CREATE OR REPLACE FUNCTION sync_room_status()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IN ('Cancelled','Checked Out','No Show') THEN
    UPDATE rooms SET status = 'Available' WHERE id = OLD.room_id;
  ELSIF NEW.status = 'Checked In' THEN
    UPDATE rooms SET status = 'Occupied' WHERE id = NEW.room_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_reservation_room_sync
  AFTER UPDATE ON reservations
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION sync_room_status();

-- Trigger 2: Auto-create housekeeping task on checkout
CREATE OR REPLACE FUNCTION create_checkout_clean_task()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'Checked Out' AND OLD.status = 'Checked In' THEN
    INSERT INTO housekeeping_tasks (room_id, task_type, priority, scheduled_date)
    VALUES (NEW.room_id, 'Checkout Clean', 'High', CURRENT_DATE);
    UPDATE rooms SET status = 'Cleaning' WHERE id = NEW.room_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_checkout_clean
  AFTER UPDATE ON reservations
  FOR EACH ROW
  EXECUTE FUNCTION create_checkout_clean_task();

-- Trigger 3: Recompute invoice totals on line_item changes
CREATE OR REPLACE FUNCTION recompute_invoice()
RETURNS TRIGGER AS $$
DECLARE
  cfg_tax NUMERIC;
  inv_id UUID;
BEGIN
  IF TG_OP = 'DELETE' THEN
    inv_id := OLD.invoice_id;
  ELSE
    inv_id := NEW.invoice_id;
  END IF;

  SELECT tax_rate_pct / 100 INTO cfg_tax FROM hotel_config LIMIT 1;
  cfg_tax := COALESCE(cfg_tax, 0.16);

  UPDATE invoices SET
    room_charges = (SELECT COALESCE(SUM(total),0) FROM invoice_line_items WHERE invoice_id = inv_id AND item_type = 'Room Charge'),
    amenity_charges = (SELECT COALESCE(SUM(total),0) FROM invoice_line_items WHERE invoice_id = inv_id AND item_type = 'Amenity'),
    tax_amount = (
      (SELECT COALESCE(SUM(total),0) FROM invoice_line_items WHERE invoice_id = inv_id AND item_type NOT IN ('Tax','Discount'))
      - COALESCE((SELECT discount_amount FROM invoices WHERE id = inv_id), 0)
    ) * cfg_tax,
    total_amount = (
      (SELECT COALESCE(SUM(total),0) FROM invoice_line_items WHERE invoice_id = inv_id AND item_type != 'Discount')
      - COALESCE((SELECT discount_amount FROM invoices WHERE id = inv_id), 0)
      + (
        (SELECT COALESCE(SUM(total),0) FROM invoice_line_items WHERE invoice_id = inv_id AND item_type NOT IN ('Tax','Discount'))
        - COALESCE((SELECT discount_amount FROM invoices WHERE id = inv_id), 0)
      ) * cfg_tax
    )
  WHERE id = inv_id;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_invoice_totals
  AFTER INSERT OR UPDATE OR DELETE ON invoice_line_items
  FOR EACH ROW
  EXECUTE FUNCTION recompute_invoice();

-- Trigger 4: Sync invoice paid_amount and balance on payment
CREATE OR REPLACE FUNCTION sync_invoice_payment()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE invoices SET
    paid_amount = (SELECT COALESCE(SUM(amount),0) FROM payments WHERE invoice_id = NEW.invoice_id),
    balance_due = total_amount - (SELECT COALESCE(SUM(amount),0) FROM payments WHERE invoice_id = NEW.invoice_id),
    status = CASE
      WHEN total_amount <= (SELECT COALESCE(SUM(amount),0) FROM payments WHERE invoice_id = NEW.invoice_id) THEN 'Paid'
      WHEN (SELECT COALESCE(SUM(amount),0) FROM payments WHERE invoice_id = NEW.invoice_id) > 0 THEN 'Partially Paid'
      ELSE status
    END
  WHERE id = NEW.invoice_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_payment
  AFTER INSERT ON payments
  FOR EACH ROW
  EXECUTE FUNCTION sync_invoice_payment();

-- Trigger 5: Universal audit log
CREATE OR REPLACE FUNCTION write_audit_log()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (user_id, action, table_name, record_id, old_data, new_data)
  VALUES (
    COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::UUID),
    TG_OP, TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    CASE WHEN TG_OP IN ('UPDATE','DELETE') THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT','UPDATE') THEN to_jsonb(NEW) ELSE NULL END
  );
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_reservations
  AFTER INSERT OR UPDATE OR DELETE ON reservations
  FOR EACH ROW EXECUTE FUNCTION write_audit_log();

CREATE TRIGGER audit_payments
  AFTER INSERT OR UPDATE OR DELETE ON payments
  FOR EACH ROW EXECUTE FUNCTION write_audit_log();

CREATE TRIGGER audit_rooms
  AFTER INSERT OR UPDATE OR DELETE ON rooms
  FOR EACH ROW EXECUTE FUNCTION write_audit_log();

CREATE TRIGGER audit_profiles
  AFTER INSERT OR UPDATE OR DELETE ON profiles
  FOR EACH ROW EXECUTE FUNCTION write_audit_log();

-- ============================================================================
-- 7. AUTH TRIGGERS
-- ============================================================================

-- Auto-create profile on sign-up
CREATE OR REPLACE FUNCTION create_profile_on_signup()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO profiles (id, full_name, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', 'Guest'), 'guest')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_profile_on_signup();

-- ============================================================================
-- 8. DATABASE FUNCTIONS (RPC Calls)
-- ============================================================================

-- RPC 1: check_room_availability
CREATE OR REPLACE FUNCTION check_room_availability(
  p_room_type_id UUID,
  p_check_in DATE,
  p_check_out DATE
)
RETURNS TABLE (
  id UUID,
  room_number VARCHAR,
  status TEXT,
  type_name TEXT,
  base_price_per_night NUMERIC
) LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT r.id, r.room_number, r.status, rt.name, rt.base_price_per_night
  FROM rooms r
  JOIN room_types rt ON r.room_type_id = rt.id
  WHERE rt.id = p_room_type_id
    AND r.status != 'Out of Order'
    AND r.id NOT IN (
      SELECT room_id FROM reservations
      WHERE status IN ('Confirmed','Checked In','Pending')
        AND check_in_date < p_check_out
        AND check_out_date > p_check_in
    );
END;
$$;

-- RPC 2: calculate_reservation_price
CREATE OR REPLACE FUNCTION calculate_reservation_price(
  p_room_id UUID,
  p_check_in DATE,
  p_check_out DATE
)
RETURNS JSONB LANGUAGE plpgsql AS $$
DECLARE
  v_room_type_id UUID;
  v_base_price NUMERIC(12,2);
  v_nightly JSONB := '[]'::JSONB;
  v_subtotal NUMERIC(12,2) := 0;
  v_tax_rate NUMERIC;
  v_date DATE;
  v_price NUMERIC(12,2);
  v_rule RECORD;
BEGIN
  SELECT room_type_id INTO v_room_type_id FROM rooms WHERE id = p_room_id;
  SELECT base_price_per_night INTO v_base_price FROM room_types WHERE id = v_room_type_id;
  SELECT COALESCE(tax_rate_pct / 100, 0.16) INTO v_tax_rate FROM hotel_config LIMIT 1;

  v_date := p_check_in;
  WHILE v_date < p_check_out LOOP
    v_price := v_base_price;

    FOR v_rule IN
      SELECT price_per_night FROM pricing_rules
      WHERE room_type_id = v_room_type_id
        AND start_date <= v_date AND end_date >= v_date
      ORDER BY priority DESC
      LIMIT 1
    LOOP
      v_price := v_rule.price_per_night;
    END LOOP;

    v_nightly := v_nightly || jsonb_build_object('date', v_date, 'price', v_price);
    v_subtotal := v_subtotal + v_price;
    v_date := v_date + 1;
  END LOOP;

  RETURN jsonb_build_object(
    'nightly_breakdown', v_nightly,
    'subtotal', v_subtotal,
    'tax', ROUND(v_subtotal * v_tax_rate, 2),
    'total', ROUND(v_subtotal * (1 + v_tax_rate), 2)
  );
END;
$$;

-- RPC 3: generate_reservation_code
CREATE OR REPLACE FUNCTION generate_reservation_code()
RETURNS VARCHAR(16) LANGUAGE plpgsql AS $$
DECLARE
  v_year VARCHAR(4);
  v_random VARCHAR(5);
  v_code VARCHAR(12);
BEGIN
  v_year := EXTRACT(YEAR FROM NOW())::VARCHAR;
  LOOP
    v_random := UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 5));
    v_code := 'HRS-' || v_year || '-' || v_random;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM reservations WHERE reservation_code = v_code);
  END LOOP;
  RETURN v_code;
END;
$$;

-- RPC 4: get_occupancy_report
CREATE OR REPLACE FUNCTION get_occupancy_report(
  p_start_date DATE,
  p_end_date DATE
)
RETURNS TABLE (
  date DATE,
  total_rooms BIGINT,
  occupied BIGINT,
  available BIGINT,
  occupancy_rate_pct NUMERIC
) LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  WITH date_series AS (
    SELECT generate_series(p_start_date, p_end_date, '1 day')::DATE AS d
  ),
  total AS (
    SELECT COUNT(*) AS cnt FROM rooms WHERE status != 'Out of Order'
  )
  SELECT
    ds.d,
    total.cnt AS total_rooms,
    COUNT(res.id) AS occupied,
    total.cnt - COUNT(res.id) AS available,
    ROUND(COUNT(res.id)::NUMERIC / total.cnt * 100, 1) AS occupancy_rate_pct
  FROM date_series ds, total
  LEFT JOIN reservations res ON
    res.check_in_date <= ds.d
    AND res.check_out_date > ds.d
    AND res.status IN ('Confirmed','Checked In','Checked Out')
  GROUP BY ds.d, total.cnt
  ORDER BY ds.d;
END;
$$;

-- RPC 5: get_revenue_report
CREATE OR REPLACE FUNCTION get_revenue_report(
  p_start_date DATE,
  p_end_date DATE
)
RETURNS TABLE (
  month TEXT,
  room_revenue NUMERIC,
  amenity_revenue NUMERIC,
  tax_collected NUMERIC,
  total_revenue NUMERIC,
  payments_received NUMERIC
) LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT
    TO_CHAR(DATE_TRUNC('month', p.payment_date), 'YYYY-MM') AS month,
    COALESCE(SUM(CASE WHEN ili.item_type = 'Room Charge' THEN ili.total ELSE 0 END), 0) AS room_revenue,
    COALESCE(SUM(CASE WHEN ili.item_type = 'Amenity' THEN ili.total ELSE 0 END), 0) AS amenity_revenue,
    COALESCE(SUM(CASE WHEN ili.item_type = 'Tax' THEN ili.total ELSE 0 END), 0) AS tax_collected,
    COALESCE(SUM(ili.total), 0) AS total_revenue,
    COALESCE(SUM(p.amount), 0) AS payments_received
  FROM payments p
  JOIN invoices inv ON p.invoice_id = inv.id
  JOIN invoice_line_items ili ON ili.invoice_id = inv.id
  WHERE p.payment_date >= p_start_date AND p.payment_date <= p_end_date + INTERVAL '1 day'
  GROUP BY DATE_TRUNC('month', p.payment_date)
  ORDER BY month DESC;
END;
$$;

-- ============================================================================
-- 9. ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- hotel_config: admin only
CREATE POLICY "admin_all_hotel_config" ON hotel_config
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- floors: admin only
CREATE POLICY "admin_all_floors" ON floors
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- room_types: public read, admin write
CREATE POLICY "public_read_room_types" ON room_types
  FOR SELECT TO anon, authenticated
  USING (is_active = TRUE);

CREATE POLICY "admin_all_room_types" ON room_types
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- amenity_catalog: public read, admin write
CREATE POLICY "public_read_amenity_catalog" ON amenity_catalog
  FOR SELECT TO anon, authenticated
  USING (is_available = TRUE);

CREATE POLICY "admin_all_amenity_catalog" ON amenity_catalog
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- rooms: guest reads available only, reception reads all/updates status, admin full
CREATE POLICY "guest_read_available_rooms" ON rooms
  FOR SELECT TO anon, authenticated
  USING (status = 'Available' OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin','housekeeping'));

CREATE POLICY "reception_update_rooms" ON rooms
  FOR UPDATE TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'))
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

CREATE POLICY "admin_all_rooms" ON rooms
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- profiles: guest reads/updates own, admin full
CREATE POLICY "guest_own_profile" ON profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "guest_update_own_profile" ON profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "admin_all_profiles" ON profiles
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- reservations
CREATE POLICY "guest_own_reservations" ON reservations
  FOR SELECT TO authenticated
  USING (guest_id = auth.uid() OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

CREATE POLICY "guest_insert_reservations" ON reservations
  FOR INSERT TO authenticated
  WITH CHECK (guest_id = auth.uid() OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

CREATE POLICY "reception_update_reservations" ON reservations
  FOR UPDATE TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'))
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

CREATE POLICY "admin_all_reservations" ON reservations
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- reservation_amenities
CREATE POLICY "guest_own_reservation_amenities" ON reservation_amenities
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM reservations WHERE id = reservation_id AND guest_id = auth.uid())
    OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

CREATE POLICY "admin_all_reservation_amenities" ON reservation_amenities
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- pricing_rules: public read, admin write
CREATE POLICY "public_read_pricing_rules" ON pricing_rules
  FOR SELECT TO anon, authenticated
  USING (TRUE);

CREATE POLICY "admin_all_pricing_rules" ON pricing_rules
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- invoices
CREATE POLICY "guest_own_invoices" ON invoices
  FOR SELECT TO authenticated
  USING (guest_id = auth.uid() OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

CREATE POLICY "reception_all_invoices" ON invoices
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'))
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

CREATE POLICY "admin_all_invoices" ON invoices
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- invoice_line_items
CREATE POLICY "guest_own_line_items" ON invoice_line_items
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM invoices WHERE id = invoice_id AND guest_id = auth.uid())
    OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

CREATE POLICY "staff_all_line_items" ON invoice_line_items
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'))
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

-- payments
CREATE POLICY "guest_own_payments" ON payments
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM invoices WHERE id = invoice_id AND guest_id = auth.uid())
    OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

CREATE POLICY "reception_insert_payments" ON payments
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

CREATE POLICY "admin_all_payments" ON payments
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- housekeeping_tasks
CREATE POLICY "housekeeping_own_tasks" ON housekeeping_tasks
  FOR SELECT TO authenticated
  USING (assigned_to = auth.uid() OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('admin','receptionist'));

CREATE POLICY "housekeeping_update_own_tasks" ON housekeeping_tasks
  FOR UPDATE TO authenticated
  USING (assigned_to = auth.uid() OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK (assigned_to = auth.uid() OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "reception_insert_tasks" ON housekeeping_tasks
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('receptionist','admin'));

CREATE POLICY "admin_all_tasks" ON housekeeping_tasks
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- maintenance_requests
CREATE POLICY "read_maintenance" ON maintenance_requests
  FOR SELECT TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('admin','receptionist','housekeeping'));

CREATE POLICY "admin_all_maintenance" ON maintenance_requests
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- reviews
CREATE POLICY "guest_own_reviews" ON reviews
  FOR SELECT TO authenticated
  USING (guest_id = auth.uid() OR is_published = TRUE OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "guest_insert_reviews" ON reviews
  FOR INSERT TO authenticated
  WITH CHECK (guest_id = auth.uid());

CREATE POLICY "guest_update_own_reviews" ON reviews
  FOR UPDATE TO authenticated
  USING (guest_id = auth.uid())
  WITH CHECK (guest_id = auth.uid());

CREATE POLICY "admin_all_reviews" ON reviews
  FOR ALL TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- notifications
CREATE POLICY "user_own_notifications" ON notifications
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "user_update_own_notifications" ON notifications
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid() AND is_read = TRUE);

-- audit_logs: admin read only
CREATE POLICY "admin_read_audit_logs" ON audit_logs
  FOR SELECT TO authenticated
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');
