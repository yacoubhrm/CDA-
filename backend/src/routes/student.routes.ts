import { Router, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { createStudentSchema } from '../schemas/student.schema.js';
import { AppError } from '../middleware/errorHandler.js';
import { Role } from '@prisma/client';

export const studentRouter = Router();

// All student routes require authentication
studentRouter.use(authenticate);

// POST /students - ADMIN only
studentRouter.post('/', authorize('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = createStudentSchema.parse(req.body);

    // Check if user exists and has STUDENT role
    const user = await prisma.user.findUnique({
      where: { id: data.userId },
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    if (user.role !== Role.STUDENT) {
      throw new AppError(400, 'User must have STUDENT role');
    }

    // Check if class group exists
    const classGroup = await prisma.classGroup.findUnique({
      where: { id: data.classGroupId },
    });

    if (!classGroup) {
      throw new AppError(404, 'Class group not found');
    }

    // Check if student already exists
    const existingStudent = await prisma.student.findUnique({
      where: { userId: data.userId },
    });

    if (existingStudent) {
      throw new AppError(409, 'Student profile already exists for this user');
    }

    const student = await prisma.student.create({
      data: {
        userId: data.userId,
        classGroupId: data.classGroupId,
        studentNumber: data.studentNumber,
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        classGroup: true,
      },
    });

    res.status(201).json(student);
  } catch (error) {
    next(error);
  }
});

// GET /students - ADMIN gets all, TEACHER gets students in assigned classes
studentRouter.get('/', authorize('ADMIN', 'TEACHER'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = req.user!;
    let whereClause = {};

    // Teachers can only see students in their assigned classes
    if (user.role === Role.TEACHER) {
      if (!user.teacherId) {
        throw new AppError(400, 'Teacher profile not found');
      }

      // Get class groups the teacher is assigned to
      const assignments = await prisma.teachingAssignment.findMany({
        where: { teacherId: user.teacherId },
        select: { classGroupId: true },
      });

      const classGroupIds = assignments.map((a) => a.classGroupId);
      whereClause = { classGroupId: { in: classGroupIds } };
    }

    const students = await prisma.student.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        classGroup: true,
      },
    });
    res.json(students);
  } catch (error) {
    next(error);
  }
});
