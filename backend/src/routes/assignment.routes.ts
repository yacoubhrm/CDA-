import { Router, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { createAssignmentSchema } from '../schemas/assignment.schema.js';
import { AppError } from '../middleware/errorHandler.js';

export const assignmentRouter = Router();

// All assignment routes require ADMIN role
assignmentRouter.use(authenticate, authorize('ADMIN'));

// POST /assignments
assignmentRouter.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = createAssignmentSchema.parse(req.body);

    // Check if teacher exists
    const teacher = await prisma.teacher.findUnique({
      where: { id: data.teacherId },
    });

    if (!teacher) {
      throw new AppError(404, 'Teacher not found');
    }

    // Check if class group exists
    const classGroup = await prisma.classGroup.findUnique({
      where: { id: data.classGroupId },
    });

    if (!classGroup) {
      throw new AppError(404, 'Class group not found');
    }

    // Check if subject exists
    const subject = await prisma.subject.findUnique({
      where: { id: data.subjectId },
    });

    if (!subject) {
      throw new AppError(404, 'Subject not found');
    }

    const assignment = await prisma.teachingAssignment.create({
      data,
      include: {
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
        classGroup: true,
        subject: true,
      },
    });

    res.status(201).json(assignment);
  } catch (error) {
    next(error);
  }
});

// GET /assignments (bonus endpoint)
assignmentRouter.get('/', async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const assignments = await prisma.teachingAssignment.findMany({
      include: {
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
        classGroup: true,
        subject: true,
      },
    });
    res.json(assignments);
  } catch (error) {
    next(error);
  }
});
