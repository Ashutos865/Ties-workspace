// server/src/middleware/auth.js

import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from 'express-async-handler';

/**
 * Middleware to protect routes that require authentication.
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-passwordHash');

      if (!req.user) {
        res.status(401);
        throw new Error('Not authorized, user not found');
      }
      next();
    } catch (error) {
      console.error('Token verification error:', error);
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }
});

/**
 * Middleware to restrict access to certain roles.
 * This should be used AFTER the 'protect' middleware.
 * @param {...string} roles - The roles that are allowed to access the route.
 */
export const authorize = (...roles) => {
  // --- THIS IS THE FIX ---
  // We flatten the 'roles' array. This handles both cases:
  // 1. authorize('ADMIN', 'MANAGER') -> roles = ['ADMIN', 'MANAGER'] -> flatRoles = ['ADMIN', 'MANAGER']
  // 2. A potential issue where roles becomes [['ADMIN', 'MANAGER']] -> flatRoles = ['ADMIN', 'MANAGER']
  const flatRoles = roles.flat();

  return (req, res, next) => {
    // Now, we check against the flattened array, which is guaranteed to be correct.
    if (!req.user || !flatRoles.includes(req.user.role)) {
      res.status(403);
      throw new Error(`Forbidden. User role '${req.user.role}' is not authorized to access this route.`);
    }
    next();
  };
};
