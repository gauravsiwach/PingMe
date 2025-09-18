import React from 'react';
import { render } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { BrowserRouter } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';

// Theme configuration (from App.jsx)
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

// Test wrapper with all necessary providers
const AllTheProviders = ({ children, theme = lightTheme }) => {
  return (
    <GoogleOAuthProvider clientId="test-client-id">
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          {children}
        </ThemeProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
};

// Custom render function
const customRender = (ui, options = {}) => {
  const { theme = lightTheme, ...renderOptions } = options;
  
  return render(ui, {
    wrapper: ({ children }) => <AllTheProviders theme={theme}>{children}</AllTheProviders>,
    ...renderOptions,
  });
};

// Create a render function for components that need dark theme
const renderWithDarkTheme = (ui, options = {}) => {
  return customRender(ui, { ...options, theme: darkTheme });
};

// Mock user data for testing
const mockUser = {
  id: '1',
  name: 'Test User',
  email: 'test@example.com',
  profilePictureUrl: 'https://example.com/avatar.jpg',
};

// Mock conversation data
const mockConversation = {
  id: '1',
  title: 'Test Conversation',
  lastMessage: 'Hello, this is a test message',
  lastMessageTime: '2024-01-01T10:00:00Z',
  participants: [mockUser],
  unreadCount: 2,
};

// Mock message data
const mockMessage = {
  id: '1',
  content: 'Test message content',
  senderId: '1',
  senderName: 'Test User',
  timestamp: '2024-01-01T10:00:00Z',
  conversationId: '1',
};

// Mock API responses
const mockApiResponses = {
  users: [mockUser],
  conversations: [mockConversation],
  messages: [mockMessage],
};

// Common test utilities
export {
  customRender as render,
  renderWithDarkTheme,
  AllTheProviders,
  lightTheme,
  darkTheme,
  mockUser,
  mockConversation,
  mockMessage,
  mockApiResponses,
};

// Re-export everything from testing library
export * from '@testing-library/react';