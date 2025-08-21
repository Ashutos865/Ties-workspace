import User from '../models/User.js';
import Employee from '../models/Employee.js';
import asyncHandler from 'express-async-handler';
import generateToken from '../utils/generateToken.js';
import bcrypt from 'bcryptjs';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, password, role } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const user = await User.create({
    fullName,
    email,
    passwordHash,
    role: role || 'EMPLOYEE',
  });
  if (user) {
    res.status(201).json({
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    res.status(401);
    throw new Error('Invalid email or password');
  }
  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (isMatch) {
    res.json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Register a new Employee User account by Admin
// @route   POST /api/auth/register-employee
// @access  Private/Admin
export const registerEmployeeByAdmin = asyncHandler(async (req, res) => {
  const {
    fullName, email, password, role, department, jobTitle, teams, joinDate, status, photo, dateOfBirth, personalContact, address, promotionHistory, ratings, feedback, workProgressNotes
  } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(409);
    throw new Error('An account with this email already exists.');
  }
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const newUser = await User.create({
    fullName,
    email,
    passwordHash,
    role: role || 'EMPLOYEE',
  });
  if (!newUser) {
    res.status(400);
    throw new Error('Invalid user data for new employee account.');
  }
  const newEmployeeProfile = await Employee.create({
    user: newUser._id,
    fullName: newUser.fullName,
    email: newUser.email,
    department, jobTitle, teams, joinDate, status, photo, dateOfBirth, personalContact, address,
    promotionHistory: promotionHistory || [],
    ratings: ratings || [],
    feedback: feedback || [],
    workProgressNotes
  });
  if (!newEmployeeProfile) {
    await User.findByIdAndDelete(newUser._id);
    res.status(400);
    throw new Error('Failed to create employee profile. User account rolled back.');
  }
  res.status(201).json({
    message: 'Employee account and profile created successfully.',
    user: {
      id: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      role: newUser.role,
    },
    employee: newEmployeeProfile,
  });
});

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
export const getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('-passwordHash');
    if (user) {
        res.json({
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Log user out
// @route   POST /api/auth/logout
// @access  Private
export const logout = asyncHandler(async (req, res) => {
  res.status(200).json({ message: 'User logged out' });
});

// --- THIS IS THE NEW FUNCTION ---
// @desc    Get all users
// @route   GET /api/auth/users
// @access  Private/Admin
export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-passwordHash');
  res.json(users);
});
