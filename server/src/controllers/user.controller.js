import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

/**
 * @desc    Get all users for chat list
 * @route   GET /api/users
 * @access  Private
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  // Find all users but exclude the currently logged-in user
  const users = await User.find({ _id: { $ne: req.user._id } })
    .select('_id fullName email profilePicture role'); // Select fields needed for the chat list

  res.status(200).json(users);
});


/**
 * @desc    Search for users by name or email
 * @route   GET /api/users/search?search=...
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
