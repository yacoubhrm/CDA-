import { z } from 'zod';
import { GradeType } from '@prisma/client';

export const createGradeSchema = z.object({
  studentId: z.string().uuid('Invalid student ID'),
  subjectId: z.string().uuid('Invalid subject ID'),
  value: z.number().min(0, 'Grade must be at least 0').max(20, 'Grade must be at most 20'),
  type: z.nativeEnum(GradeType),
  gradedAt: z.string().datetime('Invalid graded date'),
  comment: z.string().optional(),
});

export type CreateGradeInput = z.infer<typeof createGradeSchema>;
