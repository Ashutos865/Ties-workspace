// server/src/routes/workspace.routes.js

import express from 'express';
import { 
  createWorkspace, 
  getAllWorkspaces, 
  getWorkspaceById,
  addMemberToWorkspace,
  removeMemberFromWorkspace,
  createSubWorkspace,
  updateMemberRole // --- 1. IMPORT THE NEW CONTROLLER FUNCTION ---
} from '../controllers/workspace.controller.js';

import { getTasksByWorkspace } from '../controllers/task.controller.js';
import { protect, authorize } from '../middleware/auth.js'; // Import authorize as well

const router = express.Router();

// --- Main routes for the collection ---
router.route('/')
  .get(protect, getAllWorkspaces)
  .post(protect, createWorkspace);

// --- Route for getting tasks within a workspace ---
router.route('/:workspaceId/tasks')
  .get(protect, getTasksByWorkspace);

// --- Route for creating a sub-workspace ---
router.route('/:workspaceId/subworkspaces')
  .post(protect, createSubWorkspace);

// --- Routes for member management ---
router.route('/:workspaceId/members')
  .post(protect, addMemberToWorkspace);

router.route('/:workspaceId/members/:memberId')
  .delete(protect, removeMemberFromWorkspace);

// --- 2. ADD THE NEW ROUTE FOR PROMOTING/DEMOTING MEMBERS ---
router.route('/:workspaceId/members/:memberId/role')
  .put(protect, authorize('ADMIN', 'MANAGER'), updateMemberRole); // Using authorize middleware

// --- Route for a single workspace by ID (keep last) ---
router.route('/:id')
  .get(protect, getWorkspaceById);

export default router;
