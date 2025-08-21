import Job from '../models/Job.js';
import Candidate from '../models/Candidate.js';
import asyncHandler from 'express-async-handler';

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (Admin/Manager)
export const createJob = asyncHandler(async (req, res) => {
  const jobData = { ...req.body, createdBy: req.user._id };
  const job = await Job.create(jobData);
  const populatedJob = await Job.findById(job._id).populate('createdBy', 'fullName');
  res.status(201).json(populatedJob);
});

// @desc    Get all jobs for the admin dashboard
// @route   GET /api/jobs
// @access  Private (Admin/Manager)
export const getAllJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({}).populate('createdBy', 'fullName').select({ title: 1, status: 1, createdAt: 1, createdBy: 1, applicants: 1 }).sort({ createdAt: -1 });
  const jobsWithApplicantCount = jobs.map(job => ({ ...job.toObject(), applicantCount: job.applicants.length }));
  res.status(200).json(jobsWithApplicantCount);
});

// @desc    Get a single job's full details for the admin view
// @route   GET /api/jobs/:id
// @access  Private (Admin/Manager)
export const getJobByIdForAdmin = asyncHandler(async (req, res) => {
  let job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error(`Job not found with id of ${req.params.id}`);
  }
  if (!job.slug) {
    job.slug = `${job.title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')}-${Date.now()}`;
    await job.save();
  }
  const populatedJob = await job.populate([{ path: 'createdBy', select: 'fullName email' }, { path: 'applicants' }]);
  res.status(200).json(populatedJob);
});

// @desc    Update a job posting
// @route   PUT /api/jobs/:id
// @access  Private (Admin/Manager)
export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('createdBy', 'fullName');
  if (!job) {
    res.status(404);
    throw new Error(`Job not found with id of ${req.params.id}`);
  }
  res.status(200).json(job);
});

// @desc    Delete a job posting
// @route   DELETE /api/jobs/:id
// @access  Private (Admin/Manager)
export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error(`Job not found with id of ${req.params.id}`);
  }
  await job.deleteOne();
  res.status(200).json({ success: true, data: {} });
});

// --- PUBLIC CONTROLLERS ---

// @desc    Get all "Open" jobs for the public career site
// @route   GET /api/jobs/public
// @access  Public
export const getPublicJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ status: 'Open' }).select('title slug department location jobType createdAt').sort({ createdAt: -1 });
  res.status(200).json(jobs);
});

// @desc    Get a single "Open" job by its slug for the public application page
// @route   GET /api/jobs/public/:slug
// @access  Public
export const getJobBySlugForPublic = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  // Step 1: Find the job by slug, but get its status too.
  const job = await Job.findOne({ slug })
    .select('title department location jobType description benefits reportingTo status');

  // Step 2: If no job with this slug exists at all, fail clearly.
  if (!job) {
    console.error(`[PUBLIC JOB FAILURE]: No job found for slug: "${slug}"`);
    res.status(404);
    throw new Error('This job opening could not be found.');
  }

  // Step 3: The job exists, so now check if it is "Open".
  if (job.status !== 'Open') {
    console.warn(`[PUBLIC JOB BLOCKED]: A job was found for slug "${slug}" but its status is "${job.status}", not "Open". Access denied.`);
    res.status(404);
    throw new Error('This job opening is no longer available.');
  }

  // Step 4: The job exists and is open. Success.
  console.log(`[PUBLIC JOB SUCCESS]: Serving "Open" job "${job.title}" for slug: "${slug}"`);
  res.status(200).json(job);
});

// @desc    Handle a public application submission
// @route   POST /api/jobs/public/apply/:jobSlug
// @access  Public
export const applyToJob = asyncHandler(async (req, res) => {
  const { jobSlug } = req.params;
  const { fullName, email, phone, coverLetter } = req.body;
  if (!fullName || !email || !phone || !req.file) {
    res.status(400);
    throw new Error('Full name, email, phone, and a resume are required.');
  }
  const job = await Job.findOne({ slug: jobSlug, status: 'Open' });
  if (!job) {
    res.status(404);
    throw new Error('Job not found or is no longer accepting applications.');
  }
  const candidate = await Candidate.create({ fullName, email, phone, coverLetter: coverLetter || '', resume: req.file.filename, job: job._id });
  job.applicants.push(candidate._id);
  await job.save();
  res.status(201).json({ message: 'Application submitted successfully.' });
});
