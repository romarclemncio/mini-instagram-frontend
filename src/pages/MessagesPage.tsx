import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Conversation, Message } from '../types';
import { messagesApi } from '../api/messages';
import { Avatar } from '../components/user/Avatar';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../context/SocketContext';
import { formatDistanceToNow } from 'date-fns';

export function MessagesPage() {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoadingConvs, setIsLoadingConvs] = useState(true);
  const [isLoadingMsgs, setIsLoadingMsgs] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const { user } = useAuth();
  const { socket } = useSocket();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const activeConversation = conversations.find((c) => c.id === conversationId);

  // Load conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const data = await messagesApi.getConversations();
        setConversations(data);
      } catch {
        // silently fail
      } finally {
        setIsLoadingConvs(false);
      }
    };
    fetchConversations();
  }, []);

  // Load messages when conversation changes
  useEffect(() => {
    if (!conversationId) return;

    const fetchMessages = async () => {
      setIsLoadingMsgs(true);
      try {
        const data = await messagesApi.getMessages(conversationId);
        setMessages(data);
      } catch {
        // silently fail
      } finally {
        setIsLoadingMsgs(false);
      }
    };
    fetchMessages();
  }, [conversationId]);

  // Socket: join/leave conversation room
  useEffect(() => {
    if (!socket || !conversationId) return;

    socket.emit('join:conversation', conversationId);

    const handleNewMessage = (message: Message) => {
      setMessages((prev) => [...prev, message]);
    };

    socket.on('message:new', handleNewMessage);

    return () => {
      socket.emit('leave:conversation', conversationId);
      socket.off('message:new', handleNewMessage);
    };
  }, [socket, conversationId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !conversationId || isSending) return;

    setIsSending(true);
    const text = newMessage.trim();
    setNewMessage('');

    try {
      const message = await messagesApi.sendMessage(conversationId, text);
      setMessages((prev) => [...prev, message]);

      // Emit to socket for real-time delivery
      socket?.emit('message:send', { conversationId, message });

      // Update last message in conversations list
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                lastMessage: {
                  id: message.id,
                  text: message.text,
                  createdAt: message.createdAt,
                  senderId: message.sender.id,
                },
              }
            : c
        )
      );
    } catch {
      setNewMessage(text);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] md:h-[calc(100vh-2rem)] flex bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Conversations list */}
      <div className={`w-full md:w-80 border-r border-gray-200 flex flex-col ${conversationId ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-gray-200">
          <h1 className="font-semibold text-lg">{user?.username}</h1>
        </div>

        {isLoadingConvs ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <svg className="w-16 h-16 text-gray-200 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-gray-500 font-semibold">No messages yet</p>
            <p className="text-gray-400 text-sm mt-1">Start a conversation from someone's profile.</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {conversations.map((conv) => {
              const other = conv.participants[0];
              if (!other) return null;
              return (
                <button
                  key={conv.id}
                  onClick={() => navigate(`/messages/${conv.id}`)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left ${
                    conv.id === conversationId ? 'bg-gray-50' : ''
                  }`}
                >
                  <Avatar src={other.avatarUrl} alt={other.fullName} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{other.username}</p>
                    {conv.lastMessage && (
                      <p className="text-xs text-gray-400 truncate">
                        {conv.lastMessage.senderId === user?.id ? 'You: ' : ''}
                        {conv.lastMessage.text}
                      </p>
                    )}
                  </div>
                  {conv.lastMessage && (
                    <span className="text-xs text-gray-400 shrink-0">
                      {formatDistanceToNow(new Date(conv.lastMessage.createdAt), { addSuffix: false })}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Chat area */}
      {conversationId && activeConversation ? (
        <div className="flex-1 flex flex-col">
          {/* Chat header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200">
            <button
              onClick={() => navigate('/messages')}
              className="md:hidden p-1 text-gray-500"
              aria-label="Back to conversations"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            {activeConversation.participants[0] && (
              <Link
                to={`/profile/${activeConversation.participants[0].username}`}
                className="flex items-center gap-2"
              >
                <Avatar
                  src={activeConversation.participants[0].avatarUrl}
                  alt={activeConversation.participants[0].fullName}
                  size="sm"
                />
                <span className="font-semibold text-sm">
                  {activeConversation.participants[0].username}
                </span>
              </Link>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {isLoadingMsgs ? (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-400 text-sm">No messages yet. Say hello!</p>
              </div>
            ) : (
              messages.map((msg) => {
                const isOwn = msg.sender.id === user?.id;
                return (
                  <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-xs px-4 py-2 rounded-2xl text-sm ${
                        isOwn
                          ? 'bg-blue-500 text-white rounded-br-sm'
                          : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message input */}
          <form onSubmit={handleSend} className="flex items-center gap-2 px-4 py-3 border-t border-gray-200">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Message..."
              className="flex-1 px-4 py-2 bg-gray-100 rounded-full text-sm outline-none focus:bg-gray-200 transition-colors"
            />
            <button
              type="submit"
              disabled={!newMessage.trim() || isSending}
              className="text-blue-500 font-semibold text-sm disabled:opacity-40 hover:text-blue-700 transition-colors"
            >
              Send
            </button>
          </form>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center flex-col gap-3">
          <svg className="w-20 h-20 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <p className="text-gray-500 font-semibold">Your messages</p>
          <p className="text-gray-400 text-sm">Select a conversation to start chatting.</p>
        </div>
      )}
    </div>
  );
}
