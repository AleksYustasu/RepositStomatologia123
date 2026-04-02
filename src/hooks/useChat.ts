import { useState, useCallback, useEffect, useRef } from 'react';
import ChatService, { type WebSocketEventHandler } from '@/services/chat.service';
import type { Chat, ChatMessage, SendMessageData } from '@/types/chat';

interface UseChatReturn {
  conversations: Chat[];
  messages: ChatMessage[];
  isConnected: boolean;
  isLoading: boolean;
  isSending: boolean;
  isTyping: boolean;
  remoteTyping: boolean;
  error: string | null;
  hasMoreMessages: boolean;
  currentPage: number;

  fetchConversations: () => Promise<void>;
  fetchMessages: (conversationId: string, page?: number) => Promise<void>;
  loadMoreMessages: () => Promise<void>;
  connect: (conversationId: string) => void;
  disconnect: () => void;
  sendMessage: (text: string, files?: SendMessageData['file'][]) => Promise<void>;
  setTyping: (typing: boolean) => void;
  markAsRead: (messageId: string) => void;
}

export function useChat(): UseChatReturn {
  const [conversations, setConversations] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [remoteTyping, setRemoteTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const activeConversationIdRef = useRef<string | null>(null);
  const disconnectRef = useRef<(() => void) | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remoteTypingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (disconnectRef.current) {
        disconnectRef.current();
        disconnectRef.current = null;
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (remoteTypingTimeoutRef.current) {
        clearTimeout(remoteTypingTimeoutRef.current);
      }
    };
  }, []);

  const fetchConversations = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await ChatService.getConversations();
      setConversations(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch conversations';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchMessages = useCallback(
    async (conversationId: string, page: number = 1): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await ChatService.getMessages(conversationId, page);

        if (page === 1) {
          setMessages(result.data);
        } else {
          setMessages((prev) => [...prev, ...result.data]);
        }

        setCurrentPage(page);
        setHasMoreMessages(result.hasMore);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch messages';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const loadMoreMessages = useCallback(async (): Promise<void> => {
    if (!hasMoreMessages || isLoading || !activeConversationIdRef.current) return;
    await fetchMessages(activeConversationIdRef.current, currentPage + 1);
  }, [hasMoreMessages, isLoading, currentPage, fetchMessages]);

  const connect = useCallback(
    (conversationId: string): void => {
      if (disconnectRef.current) {
        disconnectRef.current();
      }

      activeConversationIdRef.current = conversationId;
      setMessages([]);
      setCurrentPage(1);
      setHasMoreMessages(true);

      fetchMessages(conversationId, 1);

      const handlers: WebSocketEventHandler = {
        onMessage: (message: ChatMessage) => {
          setMessages((prev) => {
            const exists = prev.some((m) => m.id === message.id);
            if (exists) return prev;
            return [message, ...prev];
          });

          setConversations((prev) =>
            prev.map((conv) =>
              conv.id === conversationId
                ? {
                    ...conv,
                    lastMessage: message,
                    updatedAt: message.createdAt,
                  }
                : conv,
            ),
          );
        },

        onTyping: (data: { userId: string; isTyping: boolean }) => {
          setRemoteTyping(data.isTyping);

          if (remoteTypingTimeoutRef.current) {
            clearTimeout(remoteTypingTimeoutRef.current);
          }

          if (data.isTyping) {
            remoteTypingTimeoutRef.current = setTimeout(() => {
              setRemoteTyping(false);
            }, 5000);
          }
        },

        onRead: (data: { messageId: string; readBy: string }) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === data.messageId ? { ...m, isRead: true } : m,
            ),
          );
        },

        onStatusChange: (data: { userId: string; status: string }) => {
          setConversations((prev) =>
            prev.map((conv) =>
              conv.doctorId === data.userId
                ? { ...conv, doctorStatus: data.status as Chat['doctorStatus'] }
                : conv,
            ),
          );
        },

        onConnect: () => {
          setIsConnected(true);
        },

        onDisconnect: () => {
          setIsConnected(false);
        },

        onError: () => {
          setError('Connection error. Reconnecting...');
        },
      };

      const cleanup = ChatService.initWebSocket(conversationId, handlers);
      disconnectRef.current = cleanup;
    },
    [fetchMessages],
  );

  const disconnect = useCallback((): void => {
    if (disconnectRef.current) {
      disconnectRef.current();
      disconnectRef.current = null;
    }
    activeConversationIdRef.current = null;
    setIsConnected(false);
    setRemoteTyping(false);
  }, []);

  const sendMessage = useCallback(
    async (text: string, files?: SendMessageData['file'][]): Promise<void> => {
      if (!activeConversationIdRef.current) {
        throw new Error('No active conversation');
      }

      setIsSending(true);
      setError(null);

      try {
        const message = await ChatService.sendMessage(
          activeConversationIdRef.current,
          text,
          files,
        );

        setMessages((prev) => {
          const exists = prev.some((m) => m.id === message.id);
          if (exists) return prev;
          return [message, ...prev];
        });

        // Stop typing indicator after sending
        setIsTyping(false);
        ChatService.sendTypingIndicator(false);
      } catch (err) {
        const errMessage = err instanceof Error ? err.message : 'Failed to send message';
        setError(errMessage);
        throw err;
      } finally {
        setIsSending(false);
      }
    },
    [],
  );

  const setTyping = useCallback((typing: boolean): void => {
    setIsTyping(typing);
    ChatService.sendTypingIndicator(typing);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (typing) {
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        ChatService.sendTypingIndicator(false);
      }, 3000);
    }
  }, []);

  const markAsRead = useCallback((messageId: string): void => {
    ChatService.sendReadReceipt(messageId);

    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, isRead: true } : m)),
    );
  }, []);

  return {
    conversations,
    messages,
    isConnected,
    isLoading,
    isSending,
    isTyping,
    remoteTyping,
    error,
    hasMoreMessages,
    currentPage,

    fetchConversations,
    fetchMessages,
    loadMoreMessages,
    connect,
    disconnect,
    sendMessage,
    setTyping,
    markAsRead,
  };
}

export default useChat;
