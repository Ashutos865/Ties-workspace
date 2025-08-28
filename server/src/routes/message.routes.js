import express from 'express';
import { sendMessage, getMessages } from '../controllers/message.controller.js';
import { protect } from '../middleware/auth.js'; // Assuming your auth middleware is here

const router = express.Router();

// All routes in this file are protected
router.use(protect);

router.get('/:id', getMessages); // Get messages with a specific user
router.post('/send/:id', sendMessage); // Send a message to a specific user

export default router;
