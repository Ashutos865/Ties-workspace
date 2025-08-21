// src/index.js

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import path from 'path';
import { fileURLToPath } from 'url';

// --- ROUTE IMPORTS ---
import authRoutes from './routes/auth.routes.js';
import employeeRoutes from './routes/employee.routes.js';
import taskRoutes from './routes/task.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import jobRoutes from './routes/job.routes.js';
import leaveRoutes from './routes/leave.routes.js';
import workspaceRoutes from './routes/workspace.routes.js';
import userRoutes from './routes/user.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const main = async () => {
  await connectDB();
  const app = express();

  // --- THE DEFINITIVE FIX: Apply Helmet BEFORE CORS ---
  // This sets general security headers first.
  app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  }));
 
  // This then correctly applies your specific cross-origin policy without being overridden.
  app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  }));
  
  app.use(morgan('dev'));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // --- STATIC FILE SERVING ---
  app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

  // --- API ROUTES ---
  app.use('/api/health', (_req, res) => res.status(200).json({ status: 'UP' }));
  app.use('/api/auth', authRoutes);
  app.use('/api/employees', employeeRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/leaves', leaveRoutes);
  app.use('/api/workspaces', workspaceRoutes);
  app.use('/api/users', userRoutes);
  
  // --- PRODUCTION & SPA ROUTING ---
  const buildPath = path.join(__dirname, '../../client/dist');
  app.use(express.static(buildPath));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(buildPath, 'index.html'));
  });

  // --- GLOBAL ERROR HANDLING ---
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.statusCode || 500).json({
      message: err.message || 'An unexpected error occurred',
      success: false
    });
  });

  const port = process.env.PORT || 5000;
  
  const server = app.listen(port, () => {
    console.log(`✅ Server is listening on http://localhost:${port}`);
  });

  // Handle server startup errors
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${port} is already in use. Please:`);
      console.error('   1. Kill existing processes: taskkill /f /im node.exe');
      console.error('   2. Or change PORT in .env file');
      console.error('   3. Or wait for the port to be released');
      process.exit(1);
    } else {
      console.error('❌ Server startup error:', err);
      process.exit(1);
    }
  });

  // Graceful shutdown handling
  const gracefulShutdown = (signal) => {
    console.log(`\n🔄 Received ${signal}. Starting graceful shutdown...`);
    server.close(() => {
      console.log('✅ HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
};

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
