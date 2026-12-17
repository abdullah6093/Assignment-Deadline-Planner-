import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

// Security headers & CORS
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : ['http://localhost:5173', 'http://localhost:4173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));

// Health check & API documentation summary
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'DeadlineIQ MERN API',
    version: '3.0.0',
    topic: '#12 – Assignment Deadline Planner',
    timestamp: new Date().toISOString(),
  });
});

// Core REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// 404 & Central Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
