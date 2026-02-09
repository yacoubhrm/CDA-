import { Router, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { createTeacherSchema } from '../schemas/teacher.schema.js';
import { AppError } from '../middleware/errorHandler.js';
import { Role } from '@prisma/client';

export const teacherRouter = Router();

// All teacher routes require ADMIN role
teacherRouter.use(authenticate, authorize('ADMIN'));

// POST /teachers
teacherRouter.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = createTeacherSchema.parse(req.body);

    // Check if user exists and has TEACHER role
    const user = await prisma.user.findUnique({
      where: { id: data.userId },
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    if (user.role !== Role.TEACHER) {
      throw new AppError(400, 'User must have TEACHER role');
    }

    // Check if teacher already exists
    const existingTeacher = await prisma.teacher.findUnique({
      where: { userId: data.userId },
    });

    if (existingTeacher) {
      throw new AppError(409, 'Teacher profile already exists for this user');
    }

    const teacher = await prisma.teacher.create({
      data: {
        userId: data.userId,
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    res.status(201).json(teacher);
  } catch (error) {
    next(error);
  }
});

// GET /teachers (bonus endpoint)
teacherRouter.get('/', async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const teachers = await prisma.teacher.findMany({
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        assignments: {
          include: {
            classGroup: true,
            subject: true,
          },
        },
      },
    });
    res.json(teachers);
  } catch (error) {
    next(error);
  }
});
