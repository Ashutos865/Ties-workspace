import express from 'express';
import {
  createJob,
  getAllJobs,
  getJobByIdForAdmin,
  updateJob,
  deleteJob,
  applyToJob,
  getPublicJobs,
  getJobBySlugForPublic,
} from '../controllers/job.controller.js';
// --- CORRECTED IMPORT PATH ---
import { protect, authorize } from '../middleware/auth.js';
import { uploadResume } from '../middleware/upload.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('ADMIN', 'MANAGER'), createJob)
  .get(protect, getAllJobs);

router.route('/:id')
  .get(protect, getJobByIdForAdmin)
  .put(protect, authorize('ADMIN', 'MANAGER'), updateJob)
  .delete(protect, authorize('ADMIN', 'MANAGER'), deleteJob);

// Public routes for job applications
router.get('/public', getPublicJobs);
router.get('/public/:slug', getJobBySlugForPublic);
router.post('/public/apply/:jobSlug', uploadResume, applyToJob);

// Protected route for internal job applications
router.route('/:id/apply').post(protect, uploadResume, applyToJob);

export default router;
