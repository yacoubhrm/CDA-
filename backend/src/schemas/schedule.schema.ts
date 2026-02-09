import { z } from 'zod';

export const createScheduleSchema = z.object({
  classGroupId: z.string().uuid('Invalid class group ID'),
  subjectId: z.string().uuid('Invalid subject ID'),
  teacherId: z.string().uuid('Invalid teacher ID'),
  startAt: z.string().datetime('Invalid start date'),
  endAt: z.string().datetime('Invalid end date'),
  room: z.string().optional(),
  title: z.string().optional(),
});

export const updateScheduleSchema = z.object({
  classGroupId: z.string().uuid().optional(),
  subjectId: z.string().uuid().optional(),
  teacherId: z.string().uuid().optional(),
  startAt: z.string().datetime().optional(),
  endAt: z.string().datetime().optional(),
  room: z.string().optional(),
  title: z.string().optional(),
});

export const scheduleQuerySchema = z.object({
  start: z.string().datetime().optional(),
  end: z.string().datetime().optional(),
});

export type CreateScheduleInput = z.infer<typeof createScheduleSchema>;
export type UpdateScheduleInput = z.infer<typeof updateScheduleSchema>;
export type ScheduleQueryInput = z.infer<typeof scheduleQuerySchema>;
