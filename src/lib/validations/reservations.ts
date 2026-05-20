import { z } from "zod";

export const createReservationSchema = z.object({
  roomId: z.string().uuid(),
  checkInDate: z.string(),
  checkOutDate: z.string(),
  adults: z.number().int().min(1).default(1),
  children: z.number().int().min(0).default(0),
  bookingSource: z.enum(["Website", "Walk-in", "Phone", "OTA"]).optional().default("Website"),
  specialRequests: z.string().optional(),
  amenityIds: z.array(z.string().uuid()).optional(),
});

export const updateReservationSchema = z.object({
  status: z.enum(["Confirmed", "Checked In", "Checked Out", "Cancelled", "No Show"]).optional(),
  specialRequests: z.string().optional(),
});

export const cancelReservationSchema = z.object({
  reason: z.string().min(1, "Cancellation reason is required"),
});

export type CreateReservationInput = z.infer<typeof createReservationSchema>;
export type UpdateReservationInput = z.infer<typeof updateReservationSchema>;
export type CancelReservationInput = z.infer<typeof cancelReservationSchema>;
