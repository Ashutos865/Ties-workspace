// client/src/services/messageService.ts
import axiosClient from '../api/axiosClient';

// Define the Message type
interface Message {
  _id: string;
  senderId: string;
  message: string;
  // add other fields like createdAt if they exist on your model
}

/**
 * Fetches the conversation history with a specific user.
 * @param userId - The ID of the other user in the conversation.
 */
export const getMessages = async (userId: string): Promise<Message[]> => {
  try {
    const response = await axiosClient.get<Message[]>(`/messages/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching messages for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Sends a new message to a specific user.
 * @param receiverId - The ID of the user receiving the message.
 * @param message - The content of the message.
 */
export const sendMessage = async (receiverId: string, message: string): Promise<Message> => {
    try {
        const response = await axiosClient.post<Message>(`/messages/send/${receiverId}`, { message });
        return response.data;
    } catch (error) {
        console.error(`Error sending message to user ${receiverId}:`, error);
        throw error;
    }
};
