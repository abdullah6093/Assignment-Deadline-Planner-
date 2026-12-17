import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import User from '../models/User.js';
import Task from '../models/Task.js';
import { seedDatabase } from '../utils/seedData.js';

let mongoServer;
let studentAToken;
let studentBToken;
let adminToken;
let studentATaskId;
let studentAMilestoneId;

describe('DeadlineIQ Assignment 3 – Express + MongoDB REST API Tests', () => {
  before(async () => {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-automated-suite-12345';
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    await seedDatabase({ force: true });

    // Log in Student A (Abdullah)
    const loginA = await request(app)
      .post('/api/auth/login')
      .send({ email: 'abdullah@deadlineiq.edu', password: 'Student@123' });
    assert.equal(loginA.statusCode, 200);
    studentAToken = loginA.body.token;

    // Log in Student B (Sarah)
    const loginB = await request(app)
      .post('/api/auth/login')
      .send({ email: 'sarah@deadlineiq.edu', password: 'Student@123' });
    assert.equal(loginB.statusCode, 200);
    studentBToken = loginB.body.token;

    // Log in Instructor/Admin
    const loginAdmin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'instructor@deadlineiq.edu', password: 'Admin@123' });
    assert.equal(loginAdmin.statusCode, 200);
    adminToken = loginAdmin.body.token;
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) await mongoServer.stop();
  });

  it('1. Registers a new student with hashed password and rejects duplicate email (201 & 409)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ali Hassan',
      email: 'ali@deadlineiq.edu',
      password: 'Password123',
      role: 'admin', // Attempt privilege escalation — must be ignored
    });

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.user.role, 'student');
    assert.equal(res.body.user.passwordHash, undefined);

    const dbUser = await User.findOne({ email: 'ali@deadlineiq.edu' }).select('+passwordHash');
    assert.ok(dbUser.passwordHash.startsWith('$2'));

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Ali Duplicate',
      email: 'ali@deadlineiq.edu',
      password: 'Password123',
    });
    assert.equal(dup.statusCode, 409);
  });

  it('2. Blocks unauthenticated requests to protected task endpoints (401 Unauthorized)', async () => {
    const res = await request(app).get('/api/tasks');
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.success, false);
  });

  it('3. Validates server-side schema and rejects invalid task payload (400 Bad Request)', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        course: '',
        title: 'A',
        priority: 'urgent-invalid',
        progress: 150,
      });

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
  });

  it('4. Allows authenticated student to create a task with Study Milestones (201 Created)', async () => {
    const futureDate = new Date(Date.now() + 3 * 86400000).toISOString();
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        course: 'SE 310 – Software Engineering',
        title: 'MERN Architecture Presentation',
        dueDate: futureDate,
        priority: 'high',
        progress: 0,
        status: 'not-started',
        estimatedHours: 5,
        subtasks: [
          { title: 'Prepare system diagram', completed: false },
          { title: 'Record live demo', completed: false },
        ],
        notes: 'Include A1 to A3 mapping.',
      });

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.task.subtasks.length, 2);
    studentATaskId = res.body.task.id;
    studentAMilestoneId = res.body.task.subtasks[0]._id;
  });

  it('5. Toggles Study Milestone and automatically recalculates progress & status (200 OK)', async () => {
    const res = await request(app)
      .patch(`/api/tasks/${studentATaskId}/subtasks/${studentAMilestoneId}`)
      .set('Authorization', `Bearer ${studentAToken}`);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.task.progress, 50);
    assert.equal(res.body.task.status, 'in-progress');
  });

  it('6. Enforces ownership: Student B cannot read, update, or delete Student A task (403 Forbidden)', async () => {
    const getOther = await request(app)
      .get(`/api/tasks/${studentATaskId}`)
      .set('Authorization', `Bearer ${studentBToken}`);
    assert.equal(getOther.statusCode, 403);

    const putOther = await request(app)
      .put(`/api/tasks/${studentATaskId}`)
      .set('Authorization', `Bearer ${studentBToken}`)
      .send({ title: 'Tampered Title' });
    assert.equal(putOther.statusCode, 403);

    const delOther = await request(app)
      .delete(`/api/tasks/${studentATaskId}`)
      .set('Authorization', `Bearer ${studentBToken}`);
    assert.equal(delOther.statusCode, 403);
  });

  it('7. Enforces role-based authorization on admin overview (403 for student, 200 for admin)', async () => {
    const studentAttempt = await request(app)
      .get('/api/tasks/admin/overview')
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(studentAttempt.statusCode, 403);

    const adminAttempt = await request(app)
      .get('/api/tasks/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminAttempt.statusCode, 200);
    assert.ok(Array.isArray(adminAttempt.body.students));
    assert.ok(adminAttempt.body.students.length >= 2);
  });

  it('8. Returns 404 Not Found for missing task ID and allows owner/admin delete (200 OK)', async () => {
    const fakeObjectId = new mongoose.Types.ObjectId().toString();
    const notFound = await request(app)
      .get(`/api/tasks/${fakeObjectId}`)
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(notFound.statusCode, 404);

    const del = await request(app)
      .delete(`/api/tasks/${studentATaskId}`)
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(del.statusCode, 200);

    const verifyGone = await Task.findById(studentATaskId);
    assert.equal(verifyGone, null);
  });
});
