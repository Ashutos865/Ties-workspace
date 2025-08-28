// client/src/components/chat/Message.tsx

import React from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import { useAuthStore } from '../../store/auth.store'; // Adjust import path if needed

// Define a type for our message props
interface MessageProps {
  message: {
    _id: string;
    sender: {
      _id: string;
      fullName: string;
      profilePicture?: string;
    };
    content: string;
    createdAt: string; // Assuming you get a date string
  };
}

const Message: React.FC<MessageProps> = ({ message }) => {
  const { user: currentUser } = useAuthStore();
  
  // Determine if the current user is the sender
  const isSender = currentUser?._id === message.sender._id;

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: isSender ? 'flex-end' : 'flex-start',
        mb: 2,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: isSender ? 'row-reverse' : 'row',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Avatar 
          src={message.sender.profilePicture || ''}
          sx={{ width: 32, height: 32 }}
        >
          {message.sender.fullName.charAt(0)}
        </Avatar>
        <Box
          sx={{
            py: 1,
            px: 2,
            borderRadius: '20px',
            // --- Here are the color gradients ---
            background: isSender
              ? 'linear-gradient(90deg, rgba(2,0,36,1) 0%, rgba(9,9,121,1) 35%, rgba(0,212,255,1) 100%)'
              : 'linear-gradient(90deg, #e0e0e0, #f5f5f5)',
            color: isSender ? 'white' : 'black',
            maxWidth: '60%',
          }}
        >
          <Typography variant="body1">{message.content}</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Message;
