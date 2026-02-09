import { z } from 'zod';

export const createTeacherSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
});

export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
