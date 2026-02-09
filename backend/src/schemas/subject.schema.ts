import { z } from 'zod';

export const createSubjectSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  coefficient: z.number().int().min(1, 'Coefficient must be at least 1'),
});

export const updateSubjectSchema = z.object({
  name: z.string().min(1).optional(),
  coefficient: z.number().int().min(1).optional(),
});

export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;
