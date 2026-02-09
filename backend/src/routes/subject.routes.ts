import { Router, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { createSubjectSchema, updateSubjectSchema } from '../schemas/subject.schema.js';
import { AppError } from '../middleware/errorHandler.js';
import { Role } from '@prisma/client';

export const subjectRouter = Router();

// All subject routes require authentication
subjectRouter.use(authenticate);

// GET /subjects - ADMIN gets all, TEACHER gets subjects they teach
subjectRouter.get('/', authorize('ADMIN', 'TEACHER'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = req.user!;
    let whereClause = {};

    // Teachers can only see subjects they are assigned to teach
    if (user.role === Role.TEACHER) {
      if (!user.teacherId) {
        throw new AppError(400, 'Teacher profile not found');
      }

      const assignments = await prisma.teachingAssignment.findMany({
        where: { teacherId: user.teacherId },
        select: { subjectId: true },
      });

      const subjectIds = assignments.map((a) => a.subjectId);
      whereClause = { id: { in: subjectIds } };
    }

    const subjects = await prisma.subject.findMany({
      where: whereClause,
      orderBy: { name: 'asc' },
    });
    res.json(subjects);
  } catch (error) {
    next(error);
  }
});

// POST /subjects - ADMIN only
subjectRouter.post('/', authorize('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = createSubjectSchema.parse(req.body);

    const subject = await prisma.subject.create({
      data,
    });

    res.status(201).json(subject);
  } catch (error) {
    next(error);
  }
});

// GET /subjects/:id - ADMIN only
subjectRouter.get('/:id', authorize('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const subject = await prisma.subject.findUnique({
      where: { id: req.params.id },
    });

    if (!subject) {
      throw new AppError(404, 'Subject not found');
    }

    res.json(subject);
  } catch (error) {
    next(error);
  }
});

// PUT /subjects/:id - ADMIN only
subjectRouter.put('/:id', authorize('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = updateSubjectSchema.parse(req.body);

    const subject = await prisma.subject.update({
      where: { id: req.params.id },
      data,
    });

    res.json(subject);
  } catch (error) {
    next(error);
  }
});

// DELETE /subjects/:id - ADMIN only
subjectRouter.delete('/:id', authorize('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await prisma.subject.delete({
      where: { id: req.params.id },
    });

    res.status(200).json({ message: 'Subject deleted successfully' });
  } catch (error) {
    next(error);
  }
});
