import { z } from 'zod';

export const createStudentSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  classGroupId: z.string().uuid('Invalid class group ID'),
  studentNumber: z.string().optional(),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
