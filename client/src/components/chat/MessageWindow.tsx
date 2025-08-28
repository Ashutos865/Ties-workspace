// client/src/components/chat/MessageWindow.tsx

import React, { useEffect, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import Message from './Message';

// Dummy data for demonstration. 
// Later, this will come from your chat store.
const dummyMessages = [
  { _id: '1', sender: { _id: 'other-user-id', fullName: 'Jane Doe' }, content: 'Hey, how is the project going?', createdAt: '2025-08-27T13:30:00Z' },
  { _id: '2', sender: { _id: 'current-user-id', fullName: 'You' }, content: 'It is going well! We just fixed the workspace permissions bug.', createdAt: '2025-08-27T13:31:00Z' },
  { _id: '3', sender: { _id: 'other-user-id', fullName: 'Jane Doe' }, content: 'That is great news!', createdAt: '2025-08-27T13:32:00Z' },
];

// NOTE: You will need to replace 'current-user-id' in the dummy data
// with the actual ID of the logged-in user from your auth store for the colors to work correctly.

const MessageWindow: React.FC = () => {
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to the latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [dummyMessages]);

  return (
    <Box sx={{ flexGrow: 1, p: 2, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
      {dummyMessages.length === 0 ? (
        <Typography>No messages yet. Start the conversation!</Typography>
      ) : (
        dummyMessages.map((msg) => <Message key={msg._id} message={msg} />)
      )}
      {/* This empty div is a reference point to scroll to */}
      <div ref={chatEndRef} />
    </Box>
  );
};

export default MessageWindow;
