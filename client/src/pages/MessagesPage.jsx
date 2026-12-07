import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import UserAvatar from '../components/UserAvatar';
import api from '../services/api';
import {
  MessageSquare, Send, Users, Search, ArrowLeft, AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { APPLE_EASE, SPRING_SNAPPY } from '../components/motion/MotionSystem';
import '../styles/messages.css';

const MessagesPage = () => {
  const { user } = useAuth();
  const { userId: paramUserId } = useParams();
  const [conversations, setConversations] = useState([]);
  const [activeConversationUser, setActiveConversationUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [mobileShowList, setMobileShowList] = useState(!paramUserId);

  const messagesStreamRef = useRef(null);

  // Scroll ONLY inside the internal chat message container (never moves window scroll)
  const scrollChatToBottom = () => {
    const el = messagesStreamRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  };

  // Fetch conversations list
  const fetchConversations = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/messages/conversations');
      if (res.data.success) {
        setConversations(res.data.conversations);
        if (paramUserId) {
          setMobileShowList(false);
          const match = res.data.conversations.find((c) => c.user._id === paramUserId);
          if (match) {
            setActiveConversationUser(match.user);
          } else {
            try {
              const uRes = await api.get(`/users/${paramUserId}`);
              if (uRes.data.success && uRes.data.user) {
                setActiveConversationUser(uRes.data.user);
              }
            } catch (err) {
              console.error('Target user fetch error:', err);
              setError('Unable to load the requested peer profile.');
            }
          }
        } else if (res.data.conversations.length > 0) {
          setActiveConversationUser((prev) => prev || res.data.conversations[0].user);
        }
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
      setError('Failed to load conversations. Please refresh and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [paramUserId]);

  // Fetch messages when active user changes + live background sync every 4s
  useEffect(() => {
    if (!activeConversationUser) return;
    let isMounted = true;

    const fetchMessages = async (silent = false) => {
      try {
        if (!silent) {
          setLoadingMessages(true);
          setError('');
        }
        const res = await api.get(`/messages/${activeConversationUser._id}`);
        if (isMounted && res.data.success) {
          setMessages((prev) => {
            const incoming = res.data.messages || [];
            if (silent && prev.length === incoming.length && prev[prev.length - 1]?._id === incoming[incoming.length - 1]?._id) {
              return prev;
            }
            return incoming;
          });
          // Reset unread count for this conversation in list
          setConversations((prev) =>
            prev.map((c) =>
              c.user._id === activeConversationUser._id ? { ...c, unreadCount: 0 } : c
            )
          );
        }
      } catch (err) {
        if (!silent && isMounted) {
          console.error('Error fetching messages:', err);
          setMessages([]);
          setError(err.response?.data?.message || 'Error retrieving message history.');
        }
      } finally {
        if (!silent && isMounted) {
          setLoadingMessages(false);
        }
      }
    };

    fetchMessages(false);

    const pollInterval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchMessages(true);
      }
    }, 4000);

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
    };
  }, [activeConversationUser?._id]);

  // Keep internal chat stream pinned to latest message whenever messages update
  useEffect(() => {
    scrollChatToBottom();
  }, [messages, loadingMessages]);

  const handleSelectConversation = (peer) => {
    setActiveConversationUser(peer);
    setMobileShowList(false);
    setError('');
  };

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim() || !activeConversationUser) return;

    const textToSend = newMessageText.trim();
    setNewMessageText('');

    try {
      setSending(true);
      setError('');
      const res = await api.post(`/messages/${activeConversationUser._id}`, {
        text: textToSend
      });

      if (res.data.success) {
        setMessages((prev) => [...prev, res.data.message]);
        setConversations((prev) =>
          prev.map((c) =>
            c.user._id === activeConversationUser._id
              ? {
                  ...c,
                  lastMessage: textToSend,
                  lastMessageTime: new Date().toISOString()
                }
              : c
          )
        );
      }
    } catch (err) {
      setNewMessageText(textToSend);
      setError(err.response?.data?.message || 'Error sending message');
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter((c) =>
    c.user.fullName.toLowerCase().includes(search.toLowerCase()) ||
    c.user.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main messages-page-main">
        {error && (
          <div className="alert alert-danger" style={{ marginBottom: '12px' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div className={`card messenger-container ${mobileShowList ? 'mobile-show-list' : 'mobile-show-thread'}`}>
          {/* Left Panel: Conversations List */}
          <div className="messenger-sidebar">
            <div className="messenger-sidebar-header">
              <h3>Student Chat</h3>
              <span className="badge badge-dept">{conversations.length} Connected</span>
            </div>

            <div className="convo-search-box">
              <Search size={16} className="convo-search-icon" />
              <input
                type="text"
                placeholder="Search connected peers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="convo-search-input"
              />
            </div>

            {loading ? (
              <LoadingSpinner text="Loading peers..." />
            ) : conversations.length === 0 ? (
              <div className="no-convos-state">
                <Users size={32} style={{ color: '#94a3b8', marginBottom: '8px' }} />
                <p>No connections yet.</p>
                <p className="no-convos-sub">
                  Connect with students in the Explore tab to start private chats.
                </p>
                <Link to="/explore" className="btn btn-outline-primary btn-sm" style={{ marginTop: '12px' }}>
                  Explore Students
                </Link>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="no-convos-state">
                <p>No connected peers match "{search}".</p>
              </div>
            ) : (
              <div className="conversations-scroll-list">
                {filteredConversations.map((convo) => {
                  const isActive = activeConversationUser?._id === convo.user._id;

                  return (
                    <div
                      key={convo.user._id}
                      className={`conversation-tab-item ${isActive ? 'active' : ''}`}
                      onClick={() => handleSelectConversation(convo.user)}
                    >
                      <div className="convo-avatar-wrapper">
                        <UserAvatar
                          src={convo.user.profilePicture}
                          name={convo.user.fullName}
                          size={44}
                        />
                        {convo.unreadCount > 0 && (
                          <span className="unread-dot">{convo.unreadCount}</span>
                        )}
                      </div>

                      <div className="convo-details">
                        <div className="convo-details-top">
                          <span className="convo-name">{convo.user.fullName}</span>
                          {convo.lastMessageTime && (
                            <span className="convo-time">
                              {new Date(convo.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          )}
                        </div>
                        <span className="convo-dept">{convo.user.department?.split(' ')[0]}</span>
                        <p className="convo-preview">
                          {convo.lastMessage || 'Click to begin messaging'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Panel: Active Chat Thread */}
          <div className="messenger-thread-panel">
            {activeConversationUser ? (
              <>
                {/* Chat Top Header */}
                <div className="thread-top-bar">
                  <button
                    type="button"
                    className="mobile-chats-back-btn"
                    onClick={() => setMobileShowList(true)}
                    title="Back to Conversations"
                  >
                    <ArrowLeft size={18} />
                    <span>Chats</span>
                  </button>

                  <Link to={`/profile/${activeConversationUser._id}`} className="thread-user-info">
                    <UserAvatar
                      src={activeConversationUser.profilePicture}
                      name={activeConversationUser.fullName}
                      size={40}
                    />
                    <div>
                      <h4 className="thread-user-name">{activeConversationUser.fullName}</h4>
                      <span className="thread-user-dept">
                        {activeConversationUser.department} • {activeConversationUser.usn}
                      </span>
                    </div>
                  </Link>
                </div>

                {/* Messages Body (internal scroll container only) */}
                <div className="messages-stream-box" ref={messagesStreamRef}>
                  {loadingMessages ? (
                    <LoadingSpinner text="Loading messages..." />
                  ) : messages.length === 0 ? (
                    <div className="empty-thread-state">
                      <p>This is the start of your message history with {activeConversationUser.fullName}.</p>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        Say hello and discuss your BITM projects or studies!
                      </span>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isMe = msg.sender?._id === user._id || msg.sender === user._id;

                      return (
                        <motion.div
                          key={msg._id}
                          initial={{ opacity: 0, y: 8, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.2, ease: APPLE_EASE }}
                          className={`message-bubble-row ${isMe ? 'outgoing' : 'incoming'}`}
                        >
                          {!isMe && (
                            <UserAvatar
                              src={msg.sender?.profilePicture || activeConversationUser.profilePicture}
                              name={msg.sender?.fullName || activeConversationUser.fullName}
                              size={28}
                              style={{ marginRight: '8px', alignSelf: 'flex-end' }}
                            />
                          )}
                          <div className={`message-bubble ${isMe ? 'mine' : 'theirs'}`}>
                            <p className="msg-text">{msg.text}</p>
                            <span className="msg-timestamp">
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </div>

                {/* Message Input Box */}
                <form onSubmit={handleSendMessage} className="message-composer-bar">
                  <input
                    type="text"
                    placeholder={`Message ${activeConversationUser.fullName.split(' ')[0]}...`}
                    value={newMessageText}
                    onChange={(e) => setNewMessageText(e.target.value)}
                    className="composer-input"
                  />
                  <motion.button
                    type="submit"
                    className="btn btn-primary btn-sm composer-send-btn"
                    disabled={sending || !newMessageText.trim()}
                    aria-label="Send message"
                    whileTap={{ scale: 0.92 }}
                    transition={SPRING_SNAPPY}
                  >
                    <Send size={16} />
                  </motion.button>
                </form>
              </>
            ) : (
              <div className="no-chat-selected">
                <MessageSquare size={48} style={{ color: '#cbd5e1', marginBottom: '12px' }} />
                <h3>Your Conversations</h3>
                <p>Select a connected student to view chat history.</p>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm mobile-open-chats-btn"
                  onClick={() => setMobileShowList(true)}
                  style={{ marginTop: '12px' }}
                >
                  View Connected Peers
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default MessagesPage;
