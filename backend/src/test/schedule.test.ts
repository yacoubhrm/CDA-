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

describe('Schedule Module', () => {
  let adminToken: string;
  let teacherToken: string;
  let studentToken: string;
  let classGroup: { id: string };
  let subject: { id: string };
  let teacher: { id: string };
  let student: { id: string };

  beforeEach(async () => {
    // Setup test data
    const adminUser = await createTestUser({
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
    subject = await createTestSubject('Math', 3);

    await createTestAssignment(teacher.id, classGroup.id, subject.id);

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

  describe('POST /schedule', () => {
    it('should allow ADMIN to create schedule', async () => {
      const response = await request(app)
        .post('/schedule')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          classGroupId: classGroup.id,
          subjectId: subject.id,
          teacherId: teacher.id,
          startAt: '2026-02-01T09:00:00Z',
          endAt: '2026-02-01T11:00:00Z',
          room: 'Room 101',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('classGroupId', classGroup.id);
    });

    it('should allow TEACHER to create schedule for their assignment', async () => {
      const response = await request(app)
        .post('/schedule')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          classGroupId: classGroup.id,
          subjectId: subject.id,
          teacherId: teacher.id,
          startAt: '2026-02-01T09:00:00Z',
          endAt: '2026-02-01T11:00:00Z',
        });

      expect(response.status).toBe(201);
    });

    it('should deny STUDENT from creating schedule', async () => {
      const response = await request(app)
        .post('/schedule')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          classGroupId: classGroup.id,
          subjectId: subject.id,
          teacherId: teacher.id,
          startAt: '2026-02-01T09:00:00Z',
          endAt: '2026-02-01T11:00:00Z',
        });

      expect(response.status).toBe(403);
    });
  });

  describe('GET /schedule', () => {
    beforeEach(async () => {
      // Create a schedule session
      await request(app)
        .post('/schedule')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          classGroupId: classGroup.id,
          subjectId: subject.id,
          teacherId: teacher.id,
          startAt: '2026-02-01T09:00:00Z',
          endAt: '2026-02-01T11:00:00Z',
        });
    });

    it('should return all sessions for ADMIN', async () => {
      const response = await request(app)
        .get('/schedule')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should return only assigned sessions for TEACHER', async () => {
      const response = await request(app)
        .get('/schedule')
        .set('Authorization', `Bearer ${teacherToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should return only class sessions for STUDENT', async () => {
      const response = await request(app)
        .get('/schedule')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });
});
