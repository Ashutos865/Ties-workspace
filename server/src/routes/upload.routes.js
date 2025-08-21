// server/src/routes/upload.routes.js

import express from 'express';
import { uploadProfilePicture, uploadTaskFile } from '../middleware/upload.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// --- THIS IS THE FIX ---
// The frontend is trying to POST to /image, so we are adding that route.
// It will use the same handler as the /profile-picture route.
router.post('/image', protect, uploadProfilePicture);

// Existing upload endpoints
router.post('/profile-picture', protect, uploadProfilePicture);
router.post('/task-file', protect, uploadTaskFile);

export default router;
