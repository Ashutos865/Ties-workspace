// server/src/middleware/upload.js

import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Dedicated directory for images ---
const imageUploadDir = path.join(__dirname, '../../public/uploads/images');
if (!fs.existsSync(imageUploadDir)) {
  fs.mkdirSync(imageUploadDir, { recursive: true });
}

// --- Dedicated directory for documents/resumes ---
const docUploadDir = path.join(__dirname, '../../public/uploads/resumes');
if (!fs.existsSync(docUploadDir)) {
  fs.mkdirSync(docUploadDir, { recursive: true });
}

// --- Multer Configuration for IMAGES ---
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imageUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'image-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const imageFileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('File type not supported. Please upload an image.'), false);
  }
};

const imageUpload = multer({
  storage: imageStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit for images
  fileFilter: imageFileFilter,
});

// --- Multer Configuration for DOCUMENTS (Resumes, etc.) ---
const docStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, docUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix);
  }
});

const docFileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|doc|docx/;
  const mimetype = allowedTypes.test(file.mimetype);
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());

  if (mimetype && extname) {
    return cb(null, true);
  }
  cb(new Error('File type not supported. Please upload a PDF or Word document.'));
};

const docUpload = multer({
  storage: docStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: docFileFilter,
});

// --- EXPORTABLE MIDDLEWARE FUNCTIONS ---

// THIS IS THE FIX: This function now correctly handles the 'image' field
export const uploadProfilePicture = (req, res, next) => {
  const uploadSingle = imageUpload.single('image'); // Expecting a field named 'image'
  
  uploadSingle(req, res, (err) => {
    if (err) {
      // Handle multer-specific errors, like "Unexpected field"
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ success: false, message: err.message });
      }
      // Handle other errors (like file type filter)
      return res.status(400).json({ success: false, message: err.message });
    }
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    // Success: return the file path
    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully',
      filePath: `/uploads/images/${req.file.filename}` // Correct path
    });
  });
};

// This function remains for uploading task-specific files
export const uploadTaskFile = (req, res, next) => {
  const uploadSingle = docUpload.single('taskFile');
  
  uploadSingle(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    res.status(200).json({
      success: true,
      message: 'Task file uploaded successfully',
      filePath: `/uploads/resumes/${req.file.filename}`
    });
  });
};

// This is for resume uploads from the recruitment form
export const uploadResume = docUpload.single('resume');
