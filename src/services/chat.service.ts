import api from './api';
import { Config } from '@/constants/config';
import AppStorage from '@/utils/storage';
import type {
  Chat,
  ChatMessage,
  SendMessageData,
  MessageContentType,
} from '@/types/chat';

export interface PaginatedMessages {
  data: ChatMessage[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface FileUploadResponse {
  fileUrl: string;
  fileName: string;
  fileSize: number;
  contentType: MessageContentType;
}

export type WebSocketEventHandler = {
  onMessage?: (message: ChatMessage) => void;
  onTyping?: (data: { userId: string; isTyping: boolean }) => void;
  onRead?: (data: { messageId: string; readBy: string }) => void;
  onStatusChange?: (data: { userId: string; status: string }) => void;
  onConnect?: () => void;
  onDisconnect?: (event: CloseEvent) => void;
  onError?: (error: Event) => void;
};

let wsInstance: WebSocket | null = null;
let wsReconnectTimer: ReturnType<typeof setTimeout> | null = null;
let wsReconnectAttempts = 0;
const WS_MAX_RECONNECT_ATTEMPTS = 5;
const WS_RECONNECT_BASE_DELAY = 1000;

export const ChatService = {
  async getConversations(): Promise<Chat[]> {
    const response = await api.get<Chat[]>('/consultations');
    return response.data;
  },

  async getMessages(conversationId: string, page: number = 1): Promise<PaginatedMessages> {
    const response = await api.get<PaginatedMessages>(
      `/consultations/${conversationId}/messages`,
      {
        params: { page, limit: Config.CHAT_PAGE_SIZE },
      },
    );
    return response.data;
  },

  async sendMessage(
    conversationId: string,
    text: string,
    files?: SendMessageData['file'][],
  ): Promise<ChatMessage> {
    if (files && files.length > 0) {
      const formData = new FormData();
      formData.append('content', text);
      formData.append('contentType', 'text');

      files.forEach((file, index) => {
        if (file) {
          formData.append(`files[${index}]`, {
            uri: file.uri,
            name: file.name,
            type: file.type,
          } as unknown as Blob);
        }
      });

      const response = await api.post<ChatMessage>(
        `/consultations/${conversationId}/messages`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );
      return response.data;
    }

    const response = await api.post<ChatMessage>(
      `/consultations/${conversationId}/messages`,
      { content: text, contentType: 'text' },
    );
    return response.data;
  },

  initWebSocket(conversationId: string, handlers: WebSocketEventHandler): () => void {
    closeWebSocket();

    const token = AppStorage.getAccessToken();
    const wsUrl = `${Config.WS_BASE_URL}/consultations/${conversationId}?token=${token}`;

    function connect(): void {
      wsInstance = new WebSocket(wsUrl);

      wsInstance.onopen = () => {
        wsReconnectAttempts = 0;
        handlers.onConnect?.();
      };

      wsInstance.onmessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data as string);

          switch (data.type) {
            case 'message':
              handlers.onMessage?.(data.payload as ChatMessage);
              break;
            case 'typing':
              handlers.onTyping?.(data.payload as { userId: string; isTyping: boolean });
              break;
            case 'read':
              handlers.onRead?.(data.payload as { messageId: string; readBy: string });
              break;
            case 'status':
              handlers.onStatusChange?.(data.payload as { userId: string; status: string });
              break;
          }
        } catch {
          // Ignore malformed messages
        }
      };

      wsInstance.onerror = (event: Event) => {
        handlers.onError?.(event);
      };

      wsInstance.onclose = (event: CloseEvent) => {
        handlers.onDisconnect?.(event);

        if (!event.wasClean && wsReconnectAttempts < WS_MAX_RECONNECT_ATTEMPTS) {
          const delay = WS_RECONNECT_BASE_DELAY * Math.pow(2, wsReconnectAttempts);
          wsReconnectAttempts++;
          wsReconnectTimer = setTimeout(connect, delay);
        }
      };
    }

    connect();

    return () => {
      closeWebSocket();
    };
  },

  sendTypingIndicator(isTyping: boolean): void {
    if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
      wsInstance.send(JSON.stringify({ type: 'typing', payload: { isTyping } }));
    }
  },

  sendReadReceipt(messageId: string): void {
    if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
      wsInstance.send(JSON.stringify({ type: 'read', payload: { messageId } }));
    }
  },

  async uploadFile(conversationId: string, file: {
    uri: string;
    name: string;
    type: string;
  }): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as unknown as Blob);

    const response = await api.post<FileUploadResponse>(
      `/consultations/${conversationId}/files`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      },
    );
    return response.data;
  },

  async downloadHistory(conversationId: string): Promise<Blob> {
    const response = await api.get<Blob>(
      `/consultations/${conversationId}/export`,
      { responseType: 'blob' },
    );
    return response.data;
  },
};

function closeWebSocket(): void {
  if (wsReconnectTimer) {
    clearTimeout(wsReconnectTimer);
    wsReconnectTimer = null;
  }
  if (wsInstance) {
    wsInstance.onopen = null;
    wsInstance.onmessage = null;
    wsInstance.onerror = null;
    wsInstance.onclose = null;
    if (wsInstance.readyState === WebSocket.OPEN || wsInstance.readyState === WebSocket.CONNECTING) {
      wsInstance.close(1000, 'Client disconnect');
    }
    wsInstance = null;
  }
  wsReconnectAttempts = 0;
}

export default ChatService;
