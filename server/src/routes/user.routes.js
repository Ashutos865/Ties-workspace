// server/src/routes/user.routes.js

import express from 'express';
import { searchUsers } from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Route to search for users
// GET /api/users/search?search=keyword
router.route('/search').get(protect, searchUsers);

export default router;

