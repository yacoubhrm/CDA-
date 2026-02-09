import { Router, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { createClassGroupSchema, updateClassGroupSchema } from '../schemas/classGroup.schema.js';
import { AppError } from '../middleware/errorHandler.js';

export const classGroupRouter = Router();

// All class group routes require ADMIN role
classGroupRouter.use(authenticate, authorize('ADMIN'));

// GET /class-groups
classGroupRouter.get('/', async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const classGroups = await prisma.classGroup.findMany({
      include: {
        _count: {
          select: { students: true },
        },
      },
      orderBy: { name: 'asc' },
    });
    res.json(classGroups);
  } catch (error) {
    next(error);
  }
});

// POST /class-groups
classGroupRouter.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = createClassGroupSchema.parse(req.body);

    const classGroup = await prisma.classGroup.create({
      data,
    });

    res.status(201).json(classGroup);
  } catch (error) {
    next(error);
  }
});

// GET /class-groups/:id
classGroupRouter.get('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const classGroup = await prisma.classGroup.findUnique({
      where: { id: req.params.id },
      include: {
        students: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!classGroup) {
      throw new AppError(404, 'Class group not found');
    }

    res.json(classGroup);
  } catch (error) {
    next(error);
  }
});

// PUT /class-groups/:id
classGroupRouter.put('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = updateClassGroupSchema.parse(req.body);

    const classGroup = await prisma.classGroup.update({
      where: { id: req.params.id },
      data,
    });

    res.json(classGroup);
  } catch (error) {
    next(error);
  }
});

// DELETE /class-groups/:id
classGroupRouter.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await prisma.classGroup.delete({
      where: { id: req.params.id },
    });

    res.status(200).json({ message: 'Class group deleted successfully' });
  } catch (error) {
    next(error);
  }
});
