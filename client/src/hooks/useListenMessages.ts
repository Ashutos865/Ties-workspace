import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/auth.store';
import toast from 'react-hot-toast';
import { User, Message } from '../types/chat.types'; // Import from the new types file

interface UseListenMessagesProps {
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  setUnreadSenders: React.Dispatch<React.SetStateAction<Set<string>>>;
  selectedUser: User | null;
}

const useListenMessages = ({ setMessages, setUsers, setUnreadSenders, selectedUser }: UseListenMessagesProps) => {
  const { user: currentUser } = useAuthStore((state) => state);
  
  useEffect(() => {
    if (!currentUser) return;

    const socket: Socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      query: { userId: currentUser._id },
    });

    socket.on('newMessage', (newMessage: Message) => {
      const senderId = newMessage.senderId._id;

      if (selectedUser?._id === senderId) {
        setMessages((prev) => [...prev, newMessage]);
      } else {
        toast.success(`New message from ${newMessage.senderId.fullName}`);
        setUnreadSenders((prev) => new Set(prev).add(senderId));
      }
      
      setUsers((prevUsers) => {
        const userIndex = prevUsers.findIndex(u => u._id === senderId);
        if (userIndex !== -1) {
          const updatedUser = { ...prevUsers[userIndex], lastMessage: newMessage.message, lastMessageTimestamp: Date.now() };
          const otherUsers = prevUsers.filter(u => u._id !== senderId);
          return [updatedUser, ...otherUsers];
        }
        return prevUsers;
      });
    });

    return () => {
      socket.off('newMessage');
      socket.disconnect();
    };
  }, [currentUser, setMessages, setUsers, setUnreadSenders, selectedUser]);
};

export default useListenMessages;
