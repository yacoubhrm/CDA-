import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth.routes.js';
import { userRouter } from './routes/user.routes.js';
import { classGroupRouter } from './routes/classGroup.routes.js';
import { subjectRouter } from './routes/subject.routes.js';
import { teacherRouter } from './routes/teacher.routes.js';
import { studentRouter } from './routes/student.routes.js';
import { assignmentRouter } from './routes/assignment.routes.js';
import { scheduleRouter } from './routes/schedule.routes.js';
import { gradeRouter } from './routes/grade.routes.js';
import { averageRouter } from './routes/average.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/auth', authRouter);
app.use('/users', userRouter);
app.use('/class-groups', classGroupRouter);
app.use('/subjects', subjectRouter);
app.use('/teachers', teacherRouter);
app.use('/students', studentRouter);
app.use('/assignments', assignmentRouter);
app.use('/schedule', scheduleRouter);
app.use('/grades', gradeRouter);
app.use('/averages', averageRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use(errorHandler);
