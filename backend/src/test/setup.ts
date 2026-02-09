import { PrismaClient } from '@prisma/client';
import { beforeAll, afterAll, beforeEach } from 'vitest';
import bcrypt from 'bcrypt';

export const testPrisma = new PrismaClient();

beforeAll(async () => {
  // Connect to test database
  await testPrisma.$connect();
});

afterAll(async () => {
  await testPrisma.$disconnect();
});

beforeEach(async () => {
  // Clean database before each test
  await testPrisma.grade.deleteMany();
  await testPrisma.scheduleSession.deleteMany();
  await testPrisma.teachingAssignment.deleteMany();
  await testPrisma.student.deleteMany();
  await testPrisma.teacher.deleteMany();
  await testPrisma.classGroup.deleteMany();
  await testPrisma.subject.deleteMany();
  await testPrisma.user.deleteMany();
});

// Helper functions for creating test data
export async function createTestUser(data: {
  email: string;
  password: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  firstName?: string;
  lastName?: string;
}) {
  const passwordHash = await bcrypt.hash(data.password, 10);
  return testPrisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      role: data.role,
      firstName: data.firstName || 'Test',
      lastName: data.lastName || 'User',
    },
  });
}

export async function createTestClassGroup(name: string, level?: string) {
  return testPrisma.classGroup.create({
    data: { name, level },
  });
}

export async function createTestSubject(name: string, coefficient: number) {
  return testPrisma.subject.create({
    data: { name, coefficient },
  });
}

export async function createTestTeacher(userId: string) {
  return testPrisma.teacher.create({
    data: { userId },
  });
}

export async function createTestStudent(userId: string, classGroupId: string, studentNumber?: string) {
  return testPrisma.student.create({
    data: { userId, classGroupId, studentNumber },
  });
}

export async function createTestAssignment(teacherId: string, classGroupId: string, subjectId: string) {
  return testPrisma.teachingAssignment.create({
    data: { teacherId, classGroupId, subjectId },
  });
}
