// server.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import { Server } from 'socket.io';

import { connectDB } from './config/db.js';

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
import attendanceRoutes from './routes/attendance.routes.js';
import messageRoutes from './routes/message.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- SETUP EXPRESS APP AND HTTP SERVER ---
// We create these first so they are available in the global scope.
const app = express();
const server = http.createServer(app);

// --- SETUP SOCKET.IO SERVER ---
// We attach Socket.IO to the HTTP server.
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173', // Your frontend URL
    methods: ['GET', 'POST'],
  },
});

// We need to export 'io' so that our controllers can use it to emit events.
// Also exporting 'getReceiverSocketId' for the same reason.
export { io, getReceiverSocketId };

const userSocketMap = {}; // { userId: socketId }

function getReceiverSocketId(receiverId) {
  return userSocketMap[receiverId];
}

// --- DEFINE MIDDLEWARE AND ROUTES ---
// This function encapsulates the main logic of your application.
const configureApp = () => {
  // Middleware
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }));
  app.use(morgan('dev'));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

  // API Routes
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
  app.use('/api/attendance', attendanceRoutes);
  app.use('/api/messages', messageRoutes);

  // Production vs. Development routing
  if (process.env.NODE_ENV === 'production') {
    const buildPath = path.join(__dirname, '../../client/dist');
    app.use(express.static(buildPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(buildPath, 'index.html'));
    });
  } else {
    app.get('/', (req, res) => {
      res.send('API is running in development mode...');
    });
  }

  // Global Error Handling
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.statusCode || 500).json({
      message: err.message || 'An unexpected error occurred',
      success: false
    });
  });
};

// --- DEFINE SOCKET.IO LOGIC ---
// This function sets up all the real-time event listeners.
const configureSocket = () => {
  io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);
    const userId = socket.handshake.query.userId;
    if (userId && userId !== 'undefined') {
      userSocketMap[userId] = socket.id;
    }

    io.emit('getOnlineUsers', Object.keys(userSocketMap));

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      if (userId && userId !== 'undefined') {
        delete userSocketMap[userId];
      }
      io.emit('getOnlineUsers', Object.keys(userSocketMap));
    });
  });
};

// --- START THE APPLICATION ---
const startServer = async () => {
  try {
    await connectDB();
    configureApp();
    configureSocket();

    const port = process.env.PORT || 5000;
    server.listen(port, () => {
      console.log(`✅ Server is listening on http://localhost:${port}`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${port} is already in use.`);
      } else {
        console.error('❌ Server startup error:', err);
      }
      process.exit(1);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
};

startServer();
