export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderType: 'user' | 'doctor';
  content: string;
  contentType: MessageContentType;
  fileUrl: string | null;
  fileName: string | null;
  fileSize: number | null;
  isRead: boolean;
  createdAt: string;
}

export type MessageContentType = 'text' | 'image' | 'file' | 'voice' | 'video_call_invite';

export interface Chat {
  id: string;
  userId: string;
  doctorId: string;
  doctorName: string;
  doctorAvatarUrl: string | null;
  doctorStatus: 'online' | 'busy' | 'offline';
  lastMessage: ChatMessage | null;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatCreateData {
  doctorId: string;
  initialMessage?: string;
}

export interface SendMessageData {
  chatId: string;
  content: string;
  contentType: MessageContentType;
  file?: {
    uri: string;
    name: string;
    type: string;
  };
}

export interface ChatNotification {
  chatId: string;
  messageId: string;
  senderName: string;
  preview: string;
  timestamp: string;
}
