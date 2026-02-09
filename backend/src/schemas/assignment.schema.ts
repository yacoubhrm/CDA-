import { z } from 'zod';

export const createAssignmentSchema = z.object({
  teacherId: z.string().uuid('Invalid teacher ID'),
  classGroupId: z.string().uuid('Invalid class group ID'),
  subjectId: z.string().uuid('Invalid subject ID'),
});

export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>;
