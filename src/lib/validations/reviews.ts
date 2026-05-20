import { z } from "zod";

export const createReviewSchema = z.object({
  reservationId: z.string().uuid(),
  overallRating: z.number().int().min(1).max(5),
  cleanlinessRating: z.number().int().min(1).max(5).optional(),
  serviceRating: z.number().int().min(1).max(5).optional(),
  locationRating: z.number().int().min(1).max(5).optional(),
  comment: z.string().optional(),
});

export const adminReviewResponseSchema = z.object({
  adminResponse: z.string().min(1),
  isPublished: z.boolean().optional(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type AdminReviewResponseInput = z.infer<typeof adminReviewResponseSchema>;
