// server/src/controllers/upload.controller.js

import asyncHandler from 'express-async-handler';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Define storage for uploaded files
// This will save files to 'server/public/uploads'
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(process.cwd(), 'public', 'uploads');
    // Ensure the uploads directory exists
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate a unique filename using current timestamp and original extension
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

// Filter for images only
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Initialize multer upload middleware
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 1024 * 1024 * 5, // 5MB file size limit
  },
});

// @desc    Upload a single image file
// @route   POST /api/upload/image
// @access  Private (Admin, possibly Manager)
const uploadImage = asyncHandler(async (req, res) => {
  if (req.file) {
    // Construct the URL/path that the frontend will use to access the image
    // Assuming your server serves static files from the 'public' directory
    const fileUrl = `/uploads/${req.file.filename}`;
    res.status(200).json({ message: 'File uploaded successfully', filePath: fileUrl });
  } else {
    res.status(400);
    throw new Error('No file uploaded or file type not supported.');
  }
});

export { upload, uploadImage };
