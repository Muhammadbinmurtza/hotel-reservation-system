import { z } from "zod";

export const updateUserSchema = z.object({
  fullName: z.string().min(2).optional(),
  role: z.enum(["guest", "receptionist", "admin", "housekeeping"]).optional(),
  isActive: z.boolean().optional(),
  phone: z.string().optional(),
});

export const updateConfigSchema = z.object({
  name: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  checkInTime: z.string().optional(),
  checkOutTime: z.string().optional(),
  taxRatePct: z.number().min(0).max(100).optional(),
  currency: z.string().length(3).optional(),
  cancellationHours: z.number().int().min(0).optional(),
  depositPct: z.number().min(0).max(100).optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateConfigInput = z.infer<typeof updateConfigSchema>;
