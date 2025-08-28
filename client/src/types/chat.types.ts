export interface User {
  _id: string;
  fullName: string;
  lastMessage?: string;
  lastMessageTimestamp?: number;
}

// The 'senderId' is now correctly and consistently defined as an object
export interface Message {
  _id: string;
  senderId: {
    _id: string;
    fullName: string;
    profilePicture?: string;
  };
  message: string;
  createdAt?: string;
}
