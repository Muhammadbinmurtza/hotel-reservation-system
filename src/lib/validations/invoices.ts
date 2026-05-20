import { z } from "zod";

export const updateInvoiceSchema = z.object({
  discountAmount: z.number().min(0).optional(),
  discountReason: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(["Draft", "Issued", "Paid", "Void"]).optional(),
});

export const recordPaymentSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  paymentMethod: z.enum(["Cash", "Card", "Online", "Stripe", "Bank Transfer"]),
  notes: z.string().optional(),
});

export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>;
export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;
