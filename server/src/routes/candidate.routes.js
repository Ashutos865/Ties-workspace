// server/src/routes/candidate.routes.js
import express from 'express';
import { updateCandidateStatus } from '../controllers/candidate.controller.js';
import { protect, authorize } from '../middleware/auth.js'; // Corrected import path

const router = express.Router();

// Defines the API route for updating a candidate's status
router.route('/:id/status').put(protect, authorize('ADMIN', 'MANAGER'), updateCandidateStatus);

export default router;
