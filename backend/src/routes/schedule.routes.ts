import { Router, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { createScheduleSchema, updateScheduleSchema } from '../schemas/schedule.schema.js';
import { AppError } from '../middleware/errorHandler.js';
import { Role } from '@prisma/client';

export const scheduleRouter = Router();

// All schedule routes require authentication
scheduleRouter.use(authenticate);

// GET /schedule
scheduleRouter.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { start, end } = req.query;
    const user = req.user!;

    // Build where clause based on role
    const whereClause: Record<string, unknown> = {};

    if (start && end) {
      whereClause.startAt = {
        gte: new Date(start as string),
        lte: new Date(end as string),
      };
    }

    if (user.role === Role.STUDENT) {
      // Students can only see their own class sessions
      if (!user.classGroupId) {
        throw new AppError(400, 'Student has no class group assigned');
      }
      whereClause.classGroupId = user.classGroupId;
    } else if (user.role === Role.TEACHER) {
      // Teachers can only see sessions they are assigned to
      if (!user.teacherId) {
        throw new AppError(400, 'Teacher profile not found');
      }
      whereClause.teacherId = user.teacherId;
    }
    // ADMIN can see all sessions (no additional filter)

    const sessions = await prisma.scheduleSession.findMany({
      where: whereClause,
      include: {
        classGroup: true,
        subject: true,
        teacher: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { startAt: 'asc' },
    });

    res.json(sessions);
  } catch (error) {
    next(error);
  }
});

// POST /schedule
scheduleRouter.post(
  '/',
  authorize('ADMIN', 'TEACHER'),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = createScheduleSchema.parse(req.body);
      const user = req.user!;

      // If teacher, verify they can only create sessions for their own assignments
      if (user.role === Role.TEACHER) {
        if (!user.teacherId) {
          throw new AppError(400, 'Teacher profile not found');
        }

        if (data.teacherId !== user.teacherId) {
          throw new AppError(403, 'Teachers can only create sessions for themselves');
        }

        // Verify teacher has assignment for this class/subject
        const assignment = await prisma.teachingAssignment.findFirst({
          where: {
            teacherId: user.teacherId,
            classGroupId: data.classGroupId,
            subjectId: data.subjectId,
          },
        });

        if (!assignment) {
          throw new AppError(403, 'Teacher is not assigned to this class/subject combination');
        }
      }

      const session = await prisma.scheduleSession.create({
        data: {
          classGroupId: data.classGroupId,
          subjectId: data.subjectId,
          teacherId: data.teacherId,
          startAt: new Date(data.startAt),
          endAt: new Date(data.endAt),
          room: data.room,
          title: data.title,
        },
        include: {
          classGroup: true,
          subject: true,
          teacher: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });

      res.status(201).json(session);
    } catch (error) {
      next(error);
    }
  }
);

// PUT /schedule/:id
scheduleRouter.put(
  '/:id',
  authorize('ADMIN', 'TEACHER'),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = updateScheduleSchema.parse(req.body);
      const user = req.user!;

      // Get existing session
      const existingSession = await prisma.scheduleSession.findUnique({
        where: { id: req.params.id },
      });

      if (!existingSession) {
        throw new AppError(404, 'Schedule session not found');
      }

      // If teacher, verify they own this session
      if (user.role === Role.TEACHER) {
        if (existingSession.teacherId !== user.teacherId) {
          throw new AppError(403, 'Teachers can only modify their own sessions');
        }
      }

      const updateData: Record<string, unknown> = {};
      if (data.classGroupId) updateData.classGroupId = data.classGroupId;
      if (data.subjectId) updateData.subjectId = data.subjectId;
      if (data.teacherId) updateData.teacherId = data.teacherId;
      if (data.startAt) updateData.startAt = new Date(data.startAt);
      if (data.endAt) updateData.endAt = new Date(data.endAt);
      if (data.room !== undefined) updateData.room = data.room;
      if (data.title !== undefined) updateData.title = data.title;

      const session = await prisma.scheduleSession.update({
        where: { id: req.params.id },
        data: updateData,
        include: {
          classGroup: true,
          subject: true,
          teacher: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });

      res.json(session);
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /schedule/:id
scheduleRouter.delete(
  '/:id',
  authorize('ADMIN', 'TEACHER'),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user!;

      // Get existing session
      const existingSession = await prisma.scheduleSession.findUnique({
        where: { id: req.params.id },
      });

      if (!existingSession) {
        throw new AppError(404, 'Schedule session not found');
      }

      // If teacher, verify they own this session
      if (user.role === Role.TEACHER) {
        if (existingSession.teacherId !== user.teacherId) {
          throw new AppError(403, 'Teachers can only delete their own sessions');
        }
      }

      await prisma.scheduleSession.delete({
        where: { id: req.params.id },
      });

      res.status(200).json({ message: 'Schedule session deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
);
