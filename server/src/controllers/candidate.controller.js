// server/src/controllers/candidate.controller.js
import Candidate from '../models/Candidate.js';
import asyncHandler from 'express-async-handler';

// @desc    Update a candidate's application status
// @route   PUT /api/candidates/:id/status
// @access  Private (Admin/Manager)
export const updateCandidateStatus = asyncHandler(async (req, res) => {
  const { stage } = req.body;

  const allowedStages = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];
  if (!stage || !allowedStages.includes(stage)) {
    res.status(400);
    throw new Error('Invalid stage value provided. Allowed values: ' + allowedStages.join(', '));
  }

  const candidate = await Candidate.findById(req.params.id);

  if (candidate) {
    candidate.stage = stage;
    const updatedCandidate = await candidate.save();
    res.json(updatedCandidate);
  } else {
    res.status(404);
    throw new Error('Candidate not found');
  }
});
