import React, { useState } from 'react';
import styled from 'styled-components';

const ChatContainer = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: ${props => props.theme.colors.background};
`;

const ChatHeader = styled.div`
  padding: 20px 24px;
  background: ${props => props.theme.colors.sidebar};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
`;

const HeaderAvatar = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 16px;
  object-fit: cover;
`;

const AvatarFallback = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 16px;
  background: ${props => props.theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1.2rem;
  text-transform: uppercase;
`;

const HeaderInfo = styled.div`
  display: flex;
  flex-direction: column;
`;

const HeaderName = styled.h3`
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const HeaderStatus = styled.span`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.muted};
`;

const MessagesArea = styled.div`
  flex: 1 1 auto;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  /* Hide horizontal scrollbar for all browsers */
  scrollbar-width: thin;
  scrollbar-color: ${props => props.theme.colors.primary} ${props => props.theme.colors.main};
`;

const MessageBubble = styled.div`
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  background: ${props => props.isOwn ? '#4f8cff' : props.theme.colors.sidebar};
  color: ${props => props.isOwn ? '#fff' : props.theme.colors.text};
  align-self: ${props => props.isOwn ? 'flex-end' : 'flex-start'};
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
  margin-bottom: 4px;
`;

const MessageText = styled.div`
  font-size: 0.95rem;
  line-height: 1.4;
  word-wrap: break-word;
`;

const MessageTime = styled.div`
  font-size: 0.75rem;
  color: ${props => props.isOwn ? 'rgba(255,255,255,0.8)' : props.theme.colors.muted};
  margin-top: 4px;
  text-align: ${props => props.isOwn ? 'right' : 'left'};
`;

const MessageGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: ${props => props.isOwn ? 'flex-end' : 'flex-start'};
`;

const ChatWindow = ({ messages, selectedUser, currentUser }) => {
  const [imageError, setImageError] = useState(false);
  
  const isOwnMessage = (messageUser) => {
    if (!currentUser) return messageUser === 'Me';
    return messageUser === 'Me' || messageUser === currentUser.name;
  };

  // Get first character of name for avatar fallback
  const getFirstChar = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  // Reset image error when selectedUser changes
  React.useEffect(() => {
    setImageError(false);
  }, [selectedUser]);

  // Handle image loading error
  const handleImageError = () => {
    setImageError(true);
  };

  // Show placeholder when no user is selected
  if (!selectedUser) {
    return (
      <ChatContainer>
        <ChatHeader>
          <HeaderInfo>
            <HeaderName>Select a user to start chatting</HeaderName>
            <HeaderStatus>Choose someone from your friends list</HeaderStatus>
          </HeaderInfo>
        </ChatHeader>
        <MessagesArea>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: '100%', 
            color: '#888',
            fontSize: '1.1rem' 
          }}>
            Welcome! Select a user to start a conversation.
          </div>
        </MessagesArea>
      </ChatContainer>
    );
  }

  return (
    <ChatContainer>
      <ChatHeader>
        {selectedUser.avatar && !imageError ? (
          <HeaderAvatar 
            src={selectedUser.avatar} 
            alt={selectedUser.name}
            onError={handleImageError}
          />
        ) : (
          <AvatarFallback>
            {getFirstChar(selectedUser.name)}
          </AvatarFallback>
        )}
        <HeaderInfo>
          <HeaderName>{selectedUser.name}</HeaderName>
          <HeaderStatus>
            {selectedUser.isOnline ? 'Online' : `Last seen: ${selectedUser.time || 'recently'}`}
          </HeaderStatus>
        </HeaderInfo>
      </ChatHeader>
      <MessagesArea>
        {messages && messages.length > 0 ? (
          messages.map((msg, idx) => (
            <MessageGroup key={idx} isOwn={isOwnMessage(msg.user)}>
              <MessageBubble isOwn={isOwnMessage(msg.user)}>
                <MessageText>{msg.text}</MessageText>
                <MessageTime isOwn={isOwnMessage(msg.user)}>
                  {msg.time || '9:31am'}
                </MessageTime>
              </MessageBubble>
            </MessageGroup>
          ))
        ) : (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: '100%', 
            color: '#888',
            fontSize: '1rem',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <div>No messages yet</div>
            <div style={{ fontSize: '0.9rem' }}>Start a conversation with {selectedUser.name}</div>
          </div>
        )}
      </MessagesArea>
    </ChatContainer>
  );
};

export default ChatWindow;
