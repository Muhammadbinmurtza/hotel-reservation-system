export const RESERVATION_STATUS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  CHECKED_IN: "Checked In",
  CHECKED_OUT: "Checked Out",
  CANCELLED: "Cancelled",
  NO_SHOW: "No Show",
} as const;

export const ROOM_STATUS = {
  AVAILABLE: "Available",
  OCCUPIED: "Occupied",
  MAINTENANCE: "Maintenance",
  CLEANING: "Cleaning",
  OUT_OF_ORDER: "Out of Order",
} as const;

export const INVOICE_STATUS = {
  DRAFT: "Draft",
  ISSUED: "Issued",
  PARTIALLY_PAID: "Partially Paid",
  PAID: "Paid",
  OVERDUE: "Overdue",
  VOID: "Void",
} as const;

export const PAYMENT_METHODS = ["Cash", "Card", "Online", "Stripe", "Bank Transfer"] as const;

export const TASK_TYPES = ["Checkout Clean", "Daily Clean", "Deep Clean", "Inspection", "Maintenance"] as const;

export const STATUS_BADGE_VARIANTS: Record<string, string> = {
  Confirmed: "bg-green-100 text-green-800",
  Pending: "bg-yellow-100 text-yellow-800",
  Cancelled: "bg-red-100 text-red-800",
  "Checked In": "bg-blue-100 text-blue-800",
  Cleaning: "bg-orange-100 text-orange-800",
  "Checked Out": "bg-gray-100 text-gray-800",
  Available: "bg-green-100 text-green-800",
  Occupied: "bg-red-100 text-red-800",
  Maintenance: "bg-gray-100 text-gray-800",
  Paid: "bg-green-100 text-green-800",
  "Partially Paid": "bg-yellow-100 text-yellow-800",
  Overdue: "bg-red-100 text-red-800",
};

export const ROLE_ROUTES: Record<string, string[]> = {
  "/guest": ["guest", "admin"],
  "/staff": ["receptionist", "admin"],
  "/housekeeping": ["housekeeping", "admin"],
  "/admin": ["admin"],
};
