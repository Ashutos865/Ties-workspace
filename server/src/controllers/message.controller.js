import asyncHandler from 'express-async-handler';
import Conversation from '../models/Conversation.model.js';
import Message from '../models/Message.model.js';
import { getReceiverSocketId, io } from '../index.js'; // Ensure this path matches your main server file

// @desc    Send a message
// @route   POST /api/messages/send/:id
// @access  Private
export const sendMessage = asyncHandler(async (req, res) => {
  const { message } = req.body;
  const { id: receiverId } = req.params;
  const senderId = req.user._id;

  if (!message) {
    res.status(400);
    throw new Error('Message content cannot be empty.');
  }

  let conversation = await Conversation.findOne({
    participants: { $all: [senderId, receiverId] },
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [senderId, receiverId],
    });
  }

  const newMessage = new Message({
    senderId,
    receiverId,
    message,
  });
  
  await newMessage.save();
  
  conversation.messages.push(newMessage._id);
  conversation.lastMessage = newMessage._id;
  await conversation.save();

  // Populate the sender details to include the user's name for notifications
  const populatedMessage = await Message.findById(newMessage._id).populate("senderId", "fullName");

  // Emit the message to the specific recipient if they are online
  const receiverSocketId = getReceiverSocketId(receiverId);
  if (receiverSocketId) {
    io.to(receiverSocketId).emit('newMessage', populatedMessage);
  }

  res.status(201).json(populatedMessage);
});

// @desc    Get messages between two users
// @route   GET /api/messages/:id
// @access  Private
export const getMessages = asyncHandler(async (req, res) => {
  const { id: userToChatWithId } = req.params;
  const senderId = req.user._id;

  const conversation = await Conversation.findOne({
    participants: { $all: [senderId, userToChatWithId] },
  }).populate({
     path: 'messages',
     populate: {
        path: 'senderId',
        select: 'fullName profilePicture' // Also populate sender details for message history
     }
  });

  if (!conversation) {
    return res.status(200).json([]);
  }

  res.status(200).json(conversation.messages);
});
