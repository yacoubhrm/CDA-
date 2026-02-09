import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import {
  testPrisma,
  createTestUser,
  createTestClassGroup,
  createTestSubject,
  createTestTeacher,
  createTestStudent,
  createTestAssignment,
} from './setup.js';

describe('Authentication', () => {
  describe('POST /auth/login', () => {
    it('should login successfully with valid credentials', async () => {
      await createTestUser({
        email: 'test@school.local',
        password: 'password123',
        role: 'ADMIN',
      });

      const response = await request(app).post('/auth/login').send({
        email: 'test@school.local',
        password: 'password123',
      });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body.user).toHaveProperty('email', 'test@school.local');
      expect(response.body.user).toHaveProperty('role', 'ADMIN');
    });

    it('should fail with invalid email', async () => {
      const response = await request(app).post('/auth/login').send({
        email: 'nonexistent@school.local',
        password: 'password123',
      });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('should fail with invalid password', async () => {
      await createTestUser({
        email: 'test@school.local',
        password: 'password123',
        role: 'ADMIN',
      });

      const response = await request(app).post('/auth/login').send({
        email: 'test@school.local',
        password: 'wrongpassword',
      });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('should fail with missing credentials', async () => {
      const response = await request(app).post('/auth/login').send({});

      expect(response.status).toBe(400);
    });
  });
});

describe('Authorization', () => {
  let adminToken: string;
  let teacherToken: string;
  let studentToken: string;

  beforeEach(async () => {
    // Create users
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
    await createTestTeacher(teacherUser.id);

    const classGroup = await createTestClassGroup('Test Class');
    const studentUser = await createTestUser({
      email: 'student@school.local',
      password: 'student123',
      role: 'STUDENT',
    });
    await createTestStudent(studentUser.id, classGroup.id);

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

  it('should allow ADMIN to access user management', async () => {
    const response = await request(app)
      .get('/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
  });

  it('should deny TEACHER access to user management', async () => {
    const response = await request(app)
      .get('/users')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(response.status).toBe(403);
  });

  it('should deny STUDENT access to user management', async () => {
    const response = await request(app)
      .get('/users')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(response.status).toBe(403);
  });

  it('should deny access without token', async () => {
    const response = await request(app).get('/users');

    expect(response.status).toBe(401);
  });

  it('should deny access with invalid token', async () => {
    const response = await request(app)
      .get('/users')
      .set('Authorization', 'Bearer invalid_token');

    expect(response.status).toBe(401);
  });
});

describe('Admin CRUD Operations', () => {
  let adminToken: string;

  beforeEach(async () => {
    await createTestUser({
      email: 'admin@school.local',
      password: 'admin123',
      role: 'ADMIN',
    });

    const res = await request(app).post('/auth/login').send({
      email: 'admin@school.local',
      password: 'admin123',
    });
    adminToken = res.body.accessToken;
  });

  describe('Users CRUD', () => {
    it('should create a new user', async () => {
      const response = await request(app)
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          firstName: 'New',
          lastName: 'User',
          email: 'new@school.local',
          password: 'password123',
          role: 'TEACHER',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('email', 'new@school.local');
    });

    it('should list all users', async () => {
      const response = await request(app)
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should update a user', async () => {
      const user = await createTestUser({
        email: 'update@school.local',
        password: 'password123',
        role: 'STUDENT',
      });

      const response = await request(app)
        .put(`/users/${user.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          firstName: 'Updated',
        });

      expect(response.status).toBe(200);
      expect(response.body.firstName).toBe('Updated');
    });

    it('should delete a user', async () => {
      const user = await createTestUser({
        email: 'delete@school.local',
        password: 'password123',
        role: 'STUDENT',
      });

      const response = await request(app)
        .delete(`/users/${user.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe('Class Groups CRUD', () => {
    it('should create a new class group', async () => {
      const response = await request(app)
        .post('/class-groups')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New Class',
          level: 'Level 1',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('name', 'New Class');
    });

    it('should reject duplicate class group name', async () => {
      await createTestClassGroup('Existing Class');

      const response = await request(app)
        .post('/class-groups')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Existing Class',
        });

      expect(response.status).toBe(409);
    });
  });

  describe('Subjects CRUD', () => {
    it('should create a new subject with coefficient', async () => {
      const response = await request(app)
        .post('/subjects')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Mathematics',
          coefficient: 4,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('name', 'Mathematics');
      expect(response.body).toHaveProperty('coefficient', 4);
    });
  });
});
