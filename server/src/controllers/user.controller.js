// server/src/controllers/user.controller.js

import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

/**
 * @desc    Search for users by name or email
 * @route   GET /api/users/search?q=...
 * @access  Private
 */
export const searchUsers = asyncHandler(async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { fullName: { $regex: req.query.search, $options: 'i' } }, // Case-insensitive search
          { email: { $regex: req.query.search, $options: 'i' } },
        ],
      }
    : {};

  // Find users but exclude the currently logged-in user from the results
  const users = await User.find(keyword)
    .find({ _id: { $ne: req.user._id } }) // Exclude self
    .select('_id fullName email profilePicture') // Select only necessary fields
    .limit(10); // Limit results to prevent overload

  res.json(users);
});
