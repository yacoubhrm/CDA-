import { Router, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { createGradeSchema } from '../schemas/grade.schema.js';
import { AppError } from '../middleware/errorHandler.js';
import { Role } from '@prisma/client';

export const gradeRouter = Router();

// All grade routes require authentication
gradeRouter.use(authenticate);

// POST /grades
gradeRouter.post(
  '/',
  authorize('ADMIN', 'TEACHER'),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = createGradeSchema.parse(req.body);
      const user = req.user!;

      // Get student to find their class group
      const student = await prisma.student.findUnique({
        where: { id: data.studentId },
      });

      if (!student) {
        throw new AppError(404, 'Student not found');
      }

      // Verify subject exists
      const subject = await prisma.subject.findUnique({
        where: { id: data.subjectId },
      });

      if (!subject) {
        throw new AppError(404, 'Subject not found');
      }

      let teacherId: string;

      if (user.role === Role.TEACHER) {
        if (!user.teacherId) {
          throw new AppError(400, 'Teacher profile not found');
        }
        teacherId = user.teacherId;

        // Verify teacher has assignment for this class/subject
        const assignment = await prisma.teachingAssignment.findFirst({
          where: {
            teacherId: user.teacherId,
            classGroupId: student.classGroupId,
            subjectId: data.subjectId,
          },
        });

        if (!assignment) {
          throw new AppError(
            403,
            'Teacher is not assigned to grade this student for this subject'
          );
        }
      } else {
        // ADMIN - need to specify or lookup teacher
        // For simplicity, we'll get the first teacher assigned to this class/subject
        const assignment = await prisma.teachingAssignment.findFirst({
          where: {
            classGroupId: student.classGroupId,
            subjectId: data.subjectId,
          },
        });

        if (!assignment) {
          throw new AppError(400, 'No teacher assigned to this class/subject combination');
        }
        teacherId = assignment.teacherId;
      }

      const grade = await prisma.grade.create({
        data: {
          studentId: data.studentId,
          subjectId: data.subjectId,
          teacherId,
          value: data.value,
          type: data.type,
          gradedAt: new Date(data.gradedAt),
          comment: data.comment,
        },
        include: {
          student: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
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

      res.status(201).json(grade);
    } catch (error) {
      next(error);
    }
  }
);

// GET /grades/student/:studentId
gradeRouter.get('/student/:studentId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = req.user!;
    const { studentId } = req.params;

    // Verify access rights
    if (user.role === Role.STUDENT) {
      if (user.studentId !== studentId) {
        throw new AppError(403, 'Students can only view their own grades');
      }
    } else if (user.role === Role.TEACHER) {
      // Teacher can view grades of students in their assigned classes
      if (!user.teacherId) {
        throw new AppError(400, 'Teacher profile not found');
      }

      const student = await prisma.student.findUnique({
        where: { id: studentId },
      });

      if (!student) {
        throw new AppError(404, 'Student not found');
      }

      const assignment = await prisma.teachingAssignment.findFirst({
        where: {
          teacherId: user.teacherId,
          classGroupId: student.classGroupId,
        },
      });

      if (!assignment) {
        throw new AppError(403, 'Teacher is not assigned to this student\'s class');
      }
    }
    // ADMIN can view all grades

    const grades = await prisma.grade.findMany({
      where: { studentId },
      include: {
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
      orderBy: { gradedAt: 'desc' },
    });

    res.json(grades);
  } catch (error) {
    next(error);
  }
});

// GET /grades/class/:classGroupId
gradeRouter.get(
  '/class/:classGroupId',
  authorize('ADMIN', 'TEACHER'),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user!;
      const { classGroupId } = req.params;

      // Verify class exists
      const classGroup = await prisma.classGroup.findUnique({
        where: { id: classGroupId },
      });

      if (!classGroup) {
        throw new AppError(404, 'Class group not found');
      }

      // If teacher, verify they have assignment for this class
      if (user.role === Role.TEACHER) {
        if (!user.teacherId) {
          throw new AppError(400, 'Teacher profile not found');
        }

        const assignment = await prisma.teachingAssignment.findFirst({
          where: {
            teacherId: user.teacherId,
            classGroupId,
          },
        });

        if (!assignment) {
          throw new AppError(403, 'Teacher is not assigned to this class');
        }
      }

      const grades = await prisma.grade.findMany({
        where: {
          student: {
            classGroupId,
          },
        },
        include: {
          student: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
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
        orderBy: { gradedAt: 'desc' },
      });

      res.json(grades);
    } catch (error) {
      next(error);
    }
  }
);
