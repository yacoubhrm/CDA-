import { z } from 'zod';

export const createClassGroupSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  level: z.string().optional(),
});

export const updateClassGroupSchema = z.object({
  name: z.string().min(1).optional(),
  level: z.string().optional(),
});

export type CreateClassGroupInput = z.infer<typeof createClassGroupSchema>;
export type UpdateClassGroupInput = z.infer<typeof updateClassGroupSchema>;
