// client/src/pages/ChatPage.tsx

import React, { useEffect, useState, useRef } from 'react';
import { Box, Paper, Typography, CircularProgress, TextField, IconButton, Badge } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { useAuthStore } from '../store/auth.store';
import { getAllUsers } from '../services/userService';
import { getMessages, sendMessage } from '../services/messageService';
import useListenMessages from '../hooks/useListenMessages';
import toast from 'react-hot-toast';
import { User, Message } from '../types/chat.types';

// --- CHILD COMPONENTS (No changes needed) ---
const ConversationList: React.FC<{
  users: User[];
  onSelectUser: (user: User) => void;
  selectedUser: User | null;
  loading: boolean;
  unreadSenders: Set<string>;
}> = ({ users, onSelectUser, selectedUser, loading, unreadSenders }) => {
  const sortedUsers = [...users].sort(
    (a, b) => (b.lastMessageTimestamp || 0) - (a.lastMessageTimestamp || 0)
  );
  return (
    <Paper sx={{ p: 2, height: '100%', overflowY: 'auto' }}>
      <Typography variant="h6" gutterBottom>
        Contacts
      </Typography>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
          <CircularProgress size={24} />
        </Box>
      ) : sortedUsers.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No other users found.
        </Typography>
      ) : (
        sortedUsers.map((user) => (
          <Box
            key={user._id}
            onClick={() => onSelectUser(user)}
            sx={{
              p: 1.5,
              cursor: 'pointer',
              backgroundColor:
                selectedUser?._id === user._id ? 'action.selected' : 'transparent',
              '&:hover': { backgroundColor: 'action.hover' },
              borderRadius: 1,
              mb: 1,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Typography variant="subtitle1" noWrap>
                {user.fullName}
              </Typography>
              {unreadSenders.has(user._id) && (
                <Badge color="primary" variant="dot" />
              )}
            </Box>
            <Typography variant="body2" color="text.secondary" noWrap>
              {user.lastMessage || 'No messages yet'}
            </Typography>
          </Box>
        ))
      )}
    </Paper>
  );
};

const MessageContainer: React.FC<{
  messages: Message[];
  currentUser: User;
  selectedUser: User;
  onSendMessage: (msg: string) => void;
}> = ({ messages, currentUser, selectedUser, onSendMessage }) => {
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<null | HTMLDivElement>(null);
  const handleSendMessage = () => {
    if (newMessage.trim()) {
      onSendMessage(newMessage);
      setNewMessage('');
    }
  };
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  return (
    <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6">{selectedUser.fullName}</Typography>
      </Box>
      <Box sx={{ flexGrow: 1, p: 2, overflowY: 'auto' }}>
        {messages.map((msg) => {
          const isSender = msg.senderId._id === currentUser._id;
          return (
            <Box
              key={msg._id}
              sx={{
                mb: 2,
                display: 'flex',
                justifyContent: isSender ? 'flex-end' : 'flex-start',
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  display: 'inline-block',
                  p: '10px 16px',
                  borderRadius: '20px',
                  maxWidth: '70%',
                  background: isSender
                    ? 'linear-gradient(45deg, #0B486B 30%, #F56217 90%)'
                    : '#e0e0e0',
                  color: isSender ? 'white' : 'black',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                }}
              >
                {msg.message}
              </Typography>
            </Box>
          );
        })}
        <div ref={messagesEndRef} />
      </Box>
      <Box
        sx={{
          p: 2,
          borderTop: 1,
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <TextField
          fullWidth
          variant="outlined"
          size="small"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
        />
        <IconButton color="primary" onClick={handleSendMessage} sx={{ ml: 1 }}>
          <SendIcon />
        </IconButton>
      </Box>
    </Paper>
  );
};


// --- MAIN CHAT PAGE COMPONENT ---
const ChatPage: React.FC = () => {
  const { user: currentUser } = useAuthStore((state) => state) as {
    user: User | null;
  };
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(true);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(false);
  const [unreadSenders, setUnreadSenders] = useState<Set<string>>(new Set());
  const [messages, setMessages] = useState<Message[]>([]);

  useListenMessages({
    setMessages,
    setUsers,
    setUnreadSenders,
    selectedUser,
  });

  useEffect(() => {
    if (!currentUser) return;
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const fetchedUsers = await getAllUsers();
        setUsers(fetchedUsers.filter((u) => u._id !== currentUser._id));
      } catch (error) {
        toast.error('Could not fetch users.');
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
  }, [currentUser]);

  const handleSelectUser = async (user: User) => {
    setSelectedUser(user);
    setUnreadSenders((prev) => {
      const newSet = new Set(prev);
      newSet.delete(user._id);
      return newSet;
    });
    setLoadingMessages(true);
    try {
      // --- THIS IS THE FIX ---
      // The `getMessages` service returns data where senderId might be a string.
      const rawMessages: any[] = await getMessages(user._id);
      // We map the raw data to conform to our `Message` type.
      const formattedMessages: Message[] = rawMessages.map(msg => ({
        ...msg,
        senderId: typeof msg.senderId === 'string' ? { _id: msg.senderId, fullName: 'Unknown' } : msg.senderId,
      }));
      setMessages(formattedMessages);
      // --- END OF FIX ---
    } catch (error) {
      toast.error('Could not load conversation.');
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSendMessage = async (messageContent: string) => {
    if (!selectedUser || !currentUser) return;
    try {
      // --- THIS IS THE FIX ---
      // The `sendMessage` service also returns raw data.
      const sentMessageRaw: any = await sendMessage(
        selectedUser._id,
        messageContent
      );
      // We format it to match the `Message` type before adding it to state.
      const sentMessage: Message = {
        ...sentMessageRaw,
        senderId: typeof sentMessageRaw.senderId === 'string' ? { _id: sentMessageRaw.senderId, fullName: currentUser.fullName } : sentMessageRaw.senderId,
      }
      setMessages((prevMessages) => [...prevMessages, sentMessage]);
      // --- END OF FIX ---
      
      setUsers((prevUsers) => {
        const userIndex = prevUsers.findIndex((u) => u._id === selectedUser._id);
        if (userIndex !== -1) {
          const updatedUser = {
            ...prevUsers[userIndex],
            lastMessage: `You: sentMessage.message`,
            lastMessageTimestamp: Date.now(),
          };
          const otherUsers = prevUsers.filter((u) => u._id !== selectedUser._id);
          return [updatedUser, ...otherUsers];
        }
        return prevUsers;
      });
    } catch (error) {
      toast.error('Message failed to send.');
    }
  };

  if (!currentUser) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', height: 'calc(100vh - 96px)', p: 2, gap: 2 }}>
      <Box sx={{ flex: '0 0 300px' }}>
        <ConversationList
          users={users}
          onSelectUser={handleSelectUser}
          selectedUser={selectedUser}
          loading={loadingUsers}
          unreadSenders={unreadSenders}
        />
      </Box>
      <Box sx={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column' }}>
        {selectedUser ? (
          loadingMessages ? (
            <CircularProgress sx={{ margin: 'auto' }} />
          ) : (
            <MessageContainer
              messages={messages}
              currentUser={currentUser}
              selectedUser={selectedUser}
              onSendMessage={handleSendMessage}
            />
          )
        ) : (
          <Paper
            sx={{
              flexGrow: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography variant="h6" color="text.secondary">
              Select a conversation
            </Typography>
          </Paper>
        )}
      </Box>
    </Box>
  );
};

export default ChatPage;
