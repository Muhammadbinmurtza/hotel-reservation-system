import { z } from "zod";

export const createTaskSchema = z.object({
  roomId: z.string().uuid(),
  assignedTo: z.string().uuid().optional(),
  taskType: z.enum(["Checkout Clean", "Daily Clean", "Deep Clean", "Inspection", "Maintenance"]),
  priority: z.enum(["Low", "Normal", "High", "Urgent"]).optional().default("Normal"),
  scheduledDate: z.string(),
  notes: z.string().optional(),
});

export const updateTaskSchema = z.object({
  status: z.enum(["Pending", "In Progress", "Done", "Skipped"]).optional(),
  notes: z.string().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
