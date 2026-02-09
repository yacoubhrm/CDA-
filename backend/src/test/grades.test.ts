import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import {
  createTestUser,
  createTestClassGroup,
  createTestSubject,
  createTestTeacher,
  createTestStudent,
  createTestAssignment,
} from './setup.js';

describe('Grades Module', () => {
  let adminToken: string;
  let teacherToken: string;
  let studentToken: string;
  let classGroup: { id: string };
  let subject: { id: string };
  let subject2: { id: string };
  let teacher: { id: string };
  let student: { id: string };

  beforeEach(async () => {
    // Setup test data
    await createTestUser({
      email: 'admin@school.local',
      password: 'admin123',
      role: 'ADMIN',
    });

    const teacherUser = await createTestUser({
      email: 'teacher@school.local',
      password: 'teacher123',
      role: 'TEACHER',
    });
    teacher = await createTestTeacher(teacherUser.id);

    classGroup = await createTestClassGroup('Test Class');
    subject = await createTestSubject('Math', 4);
    subject2 = await createTestSubject('Physics', 3);

    await createTestAssignment(teacher.id, classGroup.id, subject.id);
    await createTestAssignment(teacher.id, classGroup.id, subject2.id);

    const studentUser = await createTestUser({
      email: 'student@school.local',
      password: 'student123',
      role: 'STUDENT',
    });
    student = await createTestStudent(studentUser.id, classGroup.id);

    // Get tokens
    const adminRes = await request(app).post('/auth/login').send({
      email: 'admin@school.local',
      password: 'admin123',
    });
    adminToken = adminRes.body.accessToken;

    const teacherRes = await request(app).post('/auth/login').send({
      email: 'teacher@school.local',
      password: 'teacher123',
    });
    teacherToken = teacherRes.body.accessToken;

    const studentRes = await request(app).post('/auth/login').send({
      email: 'student@school.local',
      password: 'student123',
    });
    studentToken = studentRes.body.accessToken;
  });

  describe('POST /grades', () => {
    it('should allow TEACHER to create grade for assigned class/subject', async () => {
      const response = await request(app)
        .post('/grades')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          studentId: student.id,
          subjectId: subject.id,
          value: 15.5,
          type: 'EXAMEN',
          gradedAt: '2026-01-15T10:00:00Z',
          comment: 'Good work',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('value', 15.5);
    });

    it('should reject grade value below 0', async () => {
      const response = await request(app)
        .post('/grades')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          studentId: student.id,
          subjectId: subject.id,
          value: -1,
          type: 'EXAMEN',
          gradedAt: '2026-01-15T10:00:00Z',
        });

      expect(response.status).toBe(400);
    });

    it('should reject grade value above 20', async () => {
      const response = await request(app)
        .post('/grades')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          studentId: student.id,
          subjectId: subject.id,
          value: 21,
          type: 'EXAMEN',
          gradedAt: '2026-01-15T10:00:00Z',
        });

      expect(response.status).toBe(400);
    });

    it('should deny STUDENT from creating grades', async () => {
      const response = await request(app)
        .post('/grades')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          studentId: student.id,
          subjectId: subject.id,
          value: 15,
          type: 'EXAMEN',
          gradedAt: '2026-01-15T10:00:00Z',
        });

      expect(response.status).toBe(403);
    });

    it('should deny TEACHER from grading unassigned class/subject', async () => {
      const otherClass = await createTestClassGroup('Other Class');
      const otherStudentUser = await createTestUser({
        email: 'other@school.local',
        password: 'password123',
        role: 'STUDENT',
      });
      const otherStudent = await createTestStudent(otherStudentUser.id, otherClass.id);

      const response = await request(app)
        .post('/grades')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          studentId: otherStudent.id,
          subjectId: subject.id,
          value: 15,
          type: 'EXAMEN',
          gradedAt: '2026-01-15T10:00:00Z',
        });

      expect(response.status).toBe(403);
    });
  });

  describe('GET /grades/student/:studentId', () => {
    beforeEach(async () => {
      // Create some grades
      await request(app)
        .post('/grades')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          studentId: student.id,
          subjectId: subject.id,
          value: 16,
          type: 'EXAMEN',
          gradedAt: '2026-01-15T10:00:00Z',
        });
    });

    it('should allow STUDENT to view their own grades', async () => {
      const response = await request(app)
        .get(`/grades/student/${student.id}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should deny STUDENT from viewing other students grades', async () => {
      const otherStudentUser = await createTestUser({
        email: 'other@school.local',
        password: 'password123',
        role: 'STUDENT',
      });
      const otherStudent = await createTestStudent(otherStudentUser.id, classGroup.id);

      const response = await request(app)
        .get(`/grades/student/${otherStudent.id}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
    });
  });
});

describe('Averages Module', () => {
  let teacherToken: string;
  let studentToken: string;
  let classGroup: { id: string };
  let subject: { id: string };
  let subject2: { id: string };
  let teacher: { id: string };
  let student: { id: string };

  beforeEach(async () => {
    const teacherUser = await createTestUser({
      email: 'teacher@school.local',
      password: 'teacher123',
      role: 'TEACHER',
    });
    teacher = await createTestTeacher(teacherUser.id);

    classGroup = await createTestClassGroup('Test Class');
    // Math with coefficient 4, Physics with coefficient 3
    subject = await createTestSubject('Math', 4);
    subject2 = await createTestSubject('Physics', 3);

    await createTestAssignment(teacher.id, classGroup.id, subject.id);
    await createTestAssignment(teacher.id, classGroup.id, subject2.id);

    const studentUser = await createTestUser({
      email: 'student@school.local',
      password: 'student123',
      role: 'STUDENT',
    });
    student = await createTestStudent(studentUser.id, classGroup.id);

    const teacherRes = await request(app).post('/auth/login').send({
      email: 'teacher@school.local',
      password: 'teacher123',
    });
    teacherToken = teacherRes.body.accessToken;

    const studentRes = await request(app).post('/auth/login').send({
      email: 'student@school.local',
      password: 'student123',
    });
    studentToken = studentRes.body.accessToken;

    // Create grades for weighted average test
    // Math: 16 and 14 -> average = 15
    // Physics: 18 -> average = 18
    await request(app)
      .post('/grades')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        studentId: student.id,
        subjectId: subject.id,
        value: 16,
        type: 'EXAMEN',
        gradedAt: '2026-01-15T10:00:00Z',
      });

    await request(app)
      .post('/grades')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        studentId: student.id,
        subjectId: subject.id,
        value: 14,
        type: 'DEVOIR',
        gradedAt: '2026-01-20T10:00:00Z',
      });

    await request(app)
      .post('/grades')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        studentId: student.id,
        subjectId: subject2.id,
        value: 18,
        type: 'TP',
        gradedAt: '2026-01-18T10:00:00Z',
      });
  });

  describe('GET /averages/student/:studentId', () => {
    it('should calculate weighted average correctly', async () => {
      const response = await request(app)
        .get(`/averages/student/${student.id}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('studentId', student.id);
      expect(response.body).toHaveProperty('perSubject');
      expect(response.body).toHaveProperty('overallAverage');

      // Math average: (16 + 14) / 2 = 15, coefficient 4
      // Physics average: 18, coefficient 3
      // Overall: (15 * 4 + 18 * 3) / (4 + 3) = (60 + 54) / 7 = 114 / 7 ≈ 16.29
      const mathSubject = response.body.perSubject.find(
        (s: { subjectName: string }) => s.subjectName === 'Math'
      );
      expect(mathSubject.average).toBe(15);

      const physicsSubject = response.body.perSubject.find(
        (s: { subjectName: string }) => s.subjectName === 'Physics'
      );
      expect(physicsSubject.average).toBe(18);

      // Overall weighted average
      expect(response.body.overallAverage).toBeCloseTo(16.29, 1);
    });

    it('should allow STUDENT to view their own averages', async () => {
      const response = await request(app)
        .get(`/averages/student/${student.id}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
    });
  });
});
