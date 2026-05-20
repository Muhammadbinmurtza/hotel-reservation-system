export interface HotelConfig {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  country: string | null;
  phone: string | null;
  email: string | null;
  check_in_time: string;
  check_out_time: string;
  tax_rate_pct: number;
  currency: string;
  cancellation_hours: number;
  deposit_pct: number;
  created_at: string;
  updated_at: string;
}

export interface Floor {
  id: string;
  floor_number: number;
  floor_label: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RoomType {
  id: string;
  name: string;
  description: string | null;
  base_price_per_night: number;
  max_adults: number;
  max_children: number;
  total_area_sqft: number | null;
  bed_type: string | null;
  has_balcony: boolean;
  has_sea_view: boolean;
  amenities: string[];
  images: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Amenity {
  id: string;
  name: string;
  category: string | null;
  price: number;
  unit: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface Room {
  id: string;
  room_number: string;
  floor_id: string;
  room_type_id: string;
  status: "Available" | "Occupied" | "Maintenance" | "Cleaning" | "Out of Order";
  is_smoking: boolean;
  notes: string | null;
  last_cleaned_at: string | null;
  last_cleaned_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  nationality: string | null;
  passport_or_cnic: string | null;
  dob: string | null;
  gender: "Male" | "Female" | "Other" | null;
  address: string | null;
  role: "guest" | "receptionist" | "admin" | "housekeeping";
  is_active: boolean;
  avatar_url: string | null;
  loyalty_points: number;
  created_at: string;
  updated_at: string;
}

export interface Reservation {
  id: string;
  reservation_code: string;
  guest_id: string;
  room_id: string;
  check_in_date: string;
  check_out_date: string;
  adults: number;
  children: number;
  status: "Pending" | "Confirmed" | "Checked In" | "Checked Out" | "Cancelled" | "No Show";
  booking_source: "Website" | "Walk-in" | "Phone" | "OTA";
  special_requests: string | null;
  cancellation_reason: string | null;
  cancelled_at: string | null;
  cancelled_by: string | null;
  created_by: string | null;
  total_nights: number;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  reservation_id: string;
  guest_id: string;
  issue_date: string;
  due_date: string | null;
  room_charges: number;
  amenity_charges: number;
  discount_amount: number;
  discount_reason: string | null;
  tax_amount: number;
  total_amount: number;
  paid_amount: number;
  balance_due: number;
  status: "Draft" | "Issued" | "Partially Paid" | "Paid" | "Overdue" | "Void";
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  invoice_id: string;
  reservation_id: string | null;
  amount: number;
  payment_method: "Cash" | "Card" | "Online" | "Stripe" | "Bank Transfer";
  stripe_payment_intent_id: string | null;
  stripe_status: string | null;
  payment_date: string;
  received_by: string | null;
  notes: string | null;
  created_at: string;
}
