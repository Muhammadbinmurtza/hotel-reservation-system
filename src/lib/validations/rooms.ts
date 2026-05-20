import { z } from "zod";

export const createRoomSchema = z.object({
  roomNumber: z.string().min(1, "Room number is required"),
  floorId: z.string().uuid(),
  roomTypeId: z.string().uuid(),
  isSmoking: z.boolean().optional().default(false),
  notes: z.string().optional(),
});

export const updateRoomSchema = z.object({
  status: z.enum(["Available", "Occupied", "Maintenance", "Cleaning", "Out of Order"]).optional(),
  notes: z.string().optional(),
});

export const availabilityQuerySchema = z.object({
  roomTypeId: z.string().uuid(),
  checkIn: z.string(),
  checkOut: z.string(),
});

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
export type AvailabilityQueryInput = z.infer<typeof availabilityQuerySchema>;
