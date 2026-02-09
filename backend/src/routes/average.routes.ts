import { Router, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { Role } from '@prisma/client';

export const averageRouter = Router();

// All average routes require authentication
averageRouter.use(authenticate);

// GET /averages/student/:studentId
averageRouter.get('/student/:studentId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = req.user!;
    const { studentId } = req.params;

    // Verify access rights
    if (user.role === Role.STUDENT) {
      if (user.studentId !== studentId) {
        throw new AppError(403, 'Students can only view their own averages');
      }
    } else if (user.role === Role.TEACHER) {
      // Teacher can view averages of students in their assigned classes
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
        throw new AppError(403, "Teacher is not assigned to this student's class");
      }
    }
    // ADMIN can view all averages

    // Get all grades for the student
    const grades = await prisma.grade.findMany({
      where: { studentId },
      include: {
        subject: true,
      },
    });

    // Get all subjects for calculating averages
    const subjects = await prisma.subject.findMany();

    // Calculate per-subject averages
    const perSubject: Array<{
      subjectId: string;
      subjectName: string;
      coefficient: number;
      average: number | null;
      gradesCount: number;
    }> = [];

    let totalWeightedSum = 0;
    let totalCoefficients = 0;

    for (const subject of subjects) {
      const subjectGrades = grades.filter((g) => g.subjectId === subject.id);

      if (subjectGrades.length > 0) {
        const sum = subjectGrades.reduce((acc, g) => acc + g.value, 0);
        const average = sum / subjectGrades.length;

        perSubject.push({
          subjectId: subject.id,
          subjectName: subject.name,
          coefficient: subject.coefficient,
          average: Math.round(average * 100) / 100,
          gradesCount: subjectGrades.length,
        });

        totalWeightedSum += average * subject.coefficient;
        totalCoefficients += subject.coefficient;
      } else {
        perSubject.push({
          subjectId: subject.id,
          subjectName: subject.name,
          coefficient: subject.coefficient,
          average: null,
          gradesCount: 0,
        });
      }
    }

    // Calculate overall weighted average
    const overallAverage =
      totalCoefficients > 0 ? Math.round((totalWeightedSum / totalCoefficients) * 100) / 100 : null;

    res.json({
      studentId,
      perSubject,
      overallAverage,
    });
  } catch (error) {
    next(error);
  }
});
