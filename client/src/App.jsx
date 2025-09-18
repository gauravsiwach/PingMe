import React, { useState, useEffect, useRef } from 'react';
import styled, { createGlobalStyle, ThemeProvider } from 'styled-components';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { apiService } from './services/api';
import Sidebar from './components/Sidebar/Sidebar';
import ChatWindow from './components/Chat/ChatWindow';
import SearchUser from './components/SearchUser/SearchUser';
import SearchResultsList from './components/SearchResults/SearchResultsList';
import ChatList from './components/ChatList/ChatList';
import NotificationSystem from './components/Notifications/NotificationSystem';
import useNotifications from './hooks/useNotifications';
import * as signalR from '@microsoft/signalr';
import MessageInputBar from './components/MessageInput/MessageInputBar';
import Login from './components/Auth/Login';
import './App.css';

const lightTheme = {
  colors: {
    primary: '#1976d2',
    primaryDark: '#1565c0',
    background: '#f4f6fb',
    sidebar: '#fff',
    main: '#f9f9f9',
    border: '#e3e3e3',
    text: '#222',
    muted: '#888',
    accent: '#ff9800',
  },
  borderRadius: '12px',
  shadow: '0 2px 12px rgba(0,0,0,0.07)',
};

const darkTheme = {
  colors: {
    primary: '#90caf9',
    primaryDark: '#1976d2',
    background: '#181c24',
    sidebar: '#232a36',
    main: '#222b3a',
    border: '#2c3440',
    text: '#f4f6fb',
    muted: '#b0b8c1',
    accent: '#ff9800',
  },
  borderRadius: '12px',
  shadow: '0 2px 12px rgba(0,0,0,0.18)',
};

const GlobalStyle = createGlobalStyle`
  body {
    margin: 0;
    padding: 0;
    min-height: 100vh;
    font-family: 'Segoe UI', 'Roboto', 'Arial', sans-serif;
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
    transition: background 0.3s, color 0.3s;
  }
`;

const FullScreenContainer = styled.div`
  min-height: 100vh;
  width: 100vw;
  display: flex;
  flex-direction: column;
  background: ${props => props.theme.colors.background};
  transition: background 0.3s;
`;

const Layout = styled.div`
  display: flex;
  flex: 1;
  height: 100vh;
  gap: 0;
`;

const SidebarContainer = styled.div`
  flex: 0 0 350px;
  background: ${props => props.theme.colors.sidebar};
  border-right: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadow};
  display: flex;
  flex-direction: column;
  min-width: 350px;
`;

const Main = styled.div`
  flex: 1;
  background: ${props => props.theme.colors.main};
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
`;

function App() {
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [themeMode, setThemeMode] = useState('light');
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('checking');
  const [signalRConnection, setSignalRConnection] = useState(null);
  
  // Use ref to store current conversation for SignalR handler
  const currentConversationRef = useRef(null);
  
  // Initialize notification system
  const {
    notifications,
    unreadCount,
    showNotificationList,
    addUserJoinedNotification,
    addMessageNotification,
    addUserOnlineNotification,
    addUserOfflineNotification,
    toggleNotificationList,
    handleNotificationClick,
    removeNotification
  } = useNotifications();
  
  // Update ref when currentConversation changes
  useEffect(() => {
    currentConversationRef.current = currentConversation;
  }, [currentConversation]);
  
  // Test backend connection on app start
  useEffect(() => {
    const testConnection = async () => {
      try {
        const health = await apiService.healthCheck();
        console.log('Backend health check:', health);
        setConnectionStatus(health.status === 'healthy' ? 'connected' : 'error');
      } catch (error) {
        console.error('Backend connection failed:', error);
        setConnectionStatus('disconnected');
      }
    };
    
    testConnection();
  }, []);
  
  // Check for saved login state on app start
  useEffect(() => {
    const savedUser = localStorage.getItem('pingme_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setIsLoggedIn(true);
    }
  }, []);

  // Setup SignalR connection when user logs in
  useEffect(() => {
    if (isLoggedIn && user && !signalRConnection) {
      const token = localStorage.getItem('pingme_token');
      console.log('Setting up SignalR connection with token:', token ? 'Token found' : 'No token found');
      
      const connection = new signalR.HubConnectionBuilder()
        .withUrl(import.meta.env.VITE_SIGNALR_URL || 'http://localhost:5085/chatHub', {
          accessTokenFactory: () => {
            const currentToken = localStorage.getItem('pingme_token');
            console.log('SignalR requesting token:', currentToken ? 'Token provided' : 'No token');
            return currentToken;
          }
        })
        .withAutomaticReconnect()
        .build();

      // Listen for new messages
      connection.on('MessageReceived', (message) => {
        console.log('Received message via SignalR:', message);
        console.log('Current conversation ID:', currentConversationRef.current?.id);
        console.log('Message conversation ID:', message.conversationId);
        console.log('IDs match:', currentConversationRef.current && message.conversationId === currentConversationRef.current.id);
        
        // If this message is for the current conversation, add it to messages
        if (currentConversationRef.current && message.conversationId === currentConversationRef.current.id) {
          console.log('Adding message to active chat window');
          const newMessage = {
            user: message.senderName,
            text: message.content,
            time: new Date(message.sentAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            id: message.id
          };
          setMessages(prevMessages => {
            console.log('Previous messages count:', prevMessages.length);
            const updatedMessages = [...prevMessages, newMessage];
            console.log('Updated messages count:', updatedMessages.length);
            return updatedMessages;
          });
        } else {
          console.log('Message not for current conversation, showing notification');
          // Show notification for messages not in current conversation
          if (message.senderId !== user.id) {
            addMessageNotification({
              senderName: message.senderName,
              content: message.content,
              senderId: message.senderId
            }, message.conversationId);
          }
        }
        
        // Update the conversation's last message in the conversations list
        setConversations(prevConversations => 
          prevConversations.map(conv => 
            conv.id === message.conversationId 
              ? { ...conv, lastMessage: message.content, lastMessageTime: message.sentAt }
              : conv
          )
        );
      });

      // Listen for new users joining
      connection.on('NewUserJoined', (userData) => {
        console.log('New user joined:', userData);
        if (userData.id !== user.id) {
          addUserJoinedNotification(userData);
          // Also add to users list
          setUsers(prevUsers => {
            const userExists = prevUsers.some(u => u.id === userData.id);
            if (!userExists) {
              const newUser = {
                id: userData.id,
                name: userData.name,
                email: userData.email,
                avatar: userData.avatar || '',
                lastMessage: 'Available to chat',
                time: 'now',
                isOnline: userData.isOnline,
                unreadCount: 0
              };
              return [...prevUsers, newUser];
            }
            return prevUsers;
          });
        }
      });

      // Listen for users going online
      connection.on('UserOnline', (userData) => {
        console.log('User came online:', userData);
        if (userData.id !== user.id) {
          addUserOnlineNotification(userData);
          // Update user status in users list
          setUsers(prevUsers => 
            prevUsers.map(u => 
              u.id === userData.id 
                ? { ...u, isOnline: true, lastMessage: 'Online', time: 'now' }
                : u
            )
          );
        }
      });

      // Listen for users going offline
      connection.on('UserOffline', (userData) => {
        console.log('User went offline:', userData);
        if (userData.id !== user.id) {
          addUserOfflineNotification(userData);
          // Update user status in users list
          setUsers(prevUsers => 
            prevUsers.map(u => 
              u.id === userData.id 
                ? { ...u, isOnline: false, lastMessage: 'Available to chat', time: 'offline' }
                : u
            )
          );
        }
      });

      connection.start()
        .then(() => {
          console.log('SignalR Connected');
          setSignalRConnection(connection);
        })
        .catch(err => console.error('SignalR Connection failed:', err));
    }

    // Cleanup on logout
    return () => {
      if (!isLoggedIn && signalRConnection) {
        signalRConnection.stop();
        setSignalRConnection(null);
      }
    };
  }, [isLoggedIn, user, currentConversation]);
  
  // Auto-search when user types (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (search.trim()) {
        handleSearch();
      } else {
        setSearchResults([]);
        setShowSearchResults(false);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [search]);

  // Fetch users when logged in
  const fetchUsers = async () => {
    if (!user) return;
    
    try {
      const response = await apiService.getAllUsers(1, 50, user.id);
      
      // Transform backend user data to match ChatList expectations
      const transformedUsers = response.map(apiUser => ({
        id: apiUser.id,
        name: apiUser.name,
        email: apiUser.email,
        avatar: apiUser.avatar || '',
        lastMessage: apiUser.isOnline ? 'Online' : 'Available to chat',
        time: apiUser.isOnline ? 'now' : 'offline',
        isOnline: apiUser.isOnline,
        unreadCount: 0 // Will be filled when we implement conversations
      }));
      
      setUsers(transformedUsers);
      console.log('Fetched users:', transformedUsers);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  // Fetch users after login
  useEffect(() => {
    if (isLoggedIn && user) {
      fetchUsers();
      fetchConversations();
    }
  }, [isLoggedIn, user]);

  // Fetch conversations
  const fetchConversations = async () => {
    try {
      const response = await apiService.getConversations();
      setConversations(response);
      console.log('Fetched conversations:', response);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    }
  };

  // Find or create conversation with a user
  const findOrCreateConversation = async (otherUser) => {
    try {
      // Check if conversation already exists
      const existingConversation = conversations.find(conv => 
        !conv.isGroup && 
        conv.participants.some(p => p.id === otherUser.id) &&
        conv.participants.some(p => p.id === user.id)
      );

      if (existingConversation) {
        setCurrentConversation(existingConversation);
        loadConversationMessages(existingConversation.id);
        
        // Join SignalR conversation group
        if (signalRConnection) {
          await signalRConnection.invoke('JoinConversation', existingConversation.id);
        }
        
        return existingConversation;
      }

      // Create new conversation
      const newConversation = await apiService.createConversation([user.id, otherUser.id]);
      setConversations([...conversations, newConversation]);
      setCurrentConversation(newConversation);
      setMessages([]); // New conversation has no messages
      
      // Join SignalR conversation group
      if (signalRConnection) {
        await signalRConnection.invoke('JoinConversation', newConversation.id);
      }
      
      console.log('Created new conversation:', newConversation);
      return newConversation;
    } catch (error) {
      console.error('Failed to find/create conversation:', error);
      return null;
    }
  };

  // Load messages for a conversation
  const loadConversationMessages = async (conversationId) => {
    try {
      const response = await apiService.getConversationMessages(conversationId);
      // Transform backend message format to frontend format
      const transformedMessages = response.map(msg => ({
        user: msg.senderName,
        text: msg.content,
        time: new Date(msg.sentAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        id: msg.id
      }));
      setMessages(transformedMessages);
      console.log('Loaded messages:', transformedMessages);
    } catch (error) {
      console.error('Failed to load messages:', error);
      setMessages([]);
    }
  };
  
  const handleSearch = async () => {
    if (!search.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    try {
      const results = await apiService.searchUsers(search.trim());
      setSearchResults(results);
      setShowSearchResults(true);
      console.log('Search results:', results);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
      setShowSearchResults(false);
    }
  };
  const handleThemeToggle = () => setThemeMode(themeMode === 'light' ? 'dark' : 'light');
  
  const handleLoginSuccess = (userInfo) => {
    setUser(userInfo);
    setIsLoggedIn(true);
    // Save user data to localStorage for persistence
    localStorage.setItem('pingme_user', JSON.stringify(userInfo));
    console.log('User logged in:', userInfo);
  };

  const handleGuestLogin = (guestInfo) => {
    setUser(guestInfo);
    setIsLoggedIn(true);
    // Save guest data to localStorage
    localStorage.setItem('pingme_user', JSON.stringify(guestInfo));
    console.log('Guest logged in:', guestInfo);
  };

  const handleLogout = () => {
    // Disconnect SignalR
    if (signalRConnection) {
      signalRConnection.stop();
      setSignalRConnection(null);
    }
    
    setUser(null);
    setIsLoggedIn(false);
    setConversations([]);
    setMessages([]);
    setCurrentConversation(null);
    setSelectedUser(null);
    
    // Clear saved user data
    localStorage.removeItem('pingme_user');
    localStorage.removeItem('pingme_token');
    console.log('User logged out');
  };
  
  const handleSendMessage = async (text) => {
    if (!currentConversation || !selectedUser) {
      console.error('No conversation or selected user');
      return;
    }

    try {
      // Send message via API (this will trigger SignalR notification)
      const message = await apiService.sendMessage(currentConversation.id, text);
      console.log('Message sent:', message);
      
      // Note: We don't update local state here anymore since SignalR will handle it
      // via the ReceiveMessage event listener
    } catch (error) {
      console.error('Failed to send message:', error);
      // Fallback: add to local state if API fails but at least show the message
      const fallbackMessage = {
        user: user?.name || 'Me',
        text: text,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        id: `temp-${Date.now()}`
      };
      setMessages(prevMessages => [...prevMessages, fallbackMessage]);
    }
  };

  // Handle user selection - create/find conversation
  const handleUserSelect = async (selectedUser) => {
    setSelectedUser(selectedUser);
    await findOrCreateConversation(selectedUser);
  };

  // Handle notification clicks
  const handleNotificationAction = async (notification) => {
    const result = handleNotificationClick(notification);
    
    if (result) {
      switch (result.action) {
        case 'open_conversation':
          // Find conversation and set as current
          const conversation = conversations.find(c => c.id === result.conversationId);
          if (conversation) {
            setCurrentConversation(conversation);
            loadConversationMessages(conversation.id);
            // Find the other user in conversation for selectedUser
            const otherUser = conversation.participants.find(p => p.id !== user.id);
            if (otherUser) {
              setSelectedUser(otherUser);
            }
          }
          break;
        case 'open_user_chat':
          // Start chat with the user
          await handleUserSelect(result.userData);
          break;
      }
    }
  };

  // Cleanup SignalR connection on unmount
  useEffect(() => {
    return () => {
      if (signalRConnection) {
        signalRConnection.stop();
      }
    };
  }, []);

  // Show login screen if not logged in
  if (!isLoggedIn || !user) {
    return (
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
        <ThemeProvider theme={themeMode === 'light' ? lightTheme : darkTheme}>
          <GlobalStyle />
          
          {/* Connection Status Indicator */}
          <div style={{
            position: 'fixed',
            top: 10,
            right: 10,
            padding: '5px 10px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 'bold',
            zIndex: 1000,
            backgroundColor: connectionStatus === 'connected' ? '#4caf50' : 
                           connectionStatus === 'checking' ? '#ff9800' : '#f44336',
            color: 'white'
          }}>
            Backend: {connectionStatus}
          </div>
          
          <Login 
            onLoginSuccess={handleLoginSuccess}
            onGuestLogin={handleGuestLogin}
          />
        </ThemeProvider>
      </GoogleOAuthProvider>
    );
  }

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || "demo-client-id"}>
      <ThemeProvider theme={themeMode === 'light' ? lightTheme : darkTheme}>
        <GlobalStyle />
        <Router>
          <Routes>
            <Route path="/" element={
              <FullScreenContainer>
                <Layout>
                  <Sidebar user={user} onLogout={handleLogout} />
                  <SidebarContainer>
                    <SearchUser value={search} onChange={e => setSearch(e.target.value)} onSearch={handleSearch} />
                    {showSearchResults ? (
                      <SearchResultsList results={searchResults} onSelect={handleUserSelect} onClearSearch={() => setShowSearchResults(false)} />
                    ) : (
                      <ChatList friends={users} onSelect={handleUserSelect} />
                    )}
                  </SidebarContainer>
                  <Main>
                    <ChatWindow messages={messages} selectedUser={selectedUser} currentUser={user} />
                    <MessageInputBar onSend={handleSendMessage} />
                  </Main>
                </Layout>
                
                {/* Notification System */}
                <NotificationSystem
                  notifications={notifications}
                  onNotificationClick={handleNotificationAction}
                  onNotificationClose={removeNotification}
                  unreadCount={unreadCount}
                  showNotificationList={showNotificationList}
                  onToggleNotificationList={toggleNotificationList}
                />
              </FullScreenContainer>
            } />
          </Routes>
        </Router>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}

export default App;