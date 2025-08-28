import express from 'express';
import { searchUsers, getAllUsers } from '../controllers/user.controller.js'; // <-- Import getAllUsers
import { protect } from '../middleware/auth.js';

const router = express.Router();

// --- NEW ROUTE ---
// Handles GET /api/users
router.route('/').get(protect, getAllUsers);

// --- EXISTING ROUTE ---
// Handles GET /api/users/search?search=...
router.route('/search').get(protect, searchUsers);

export default router;
