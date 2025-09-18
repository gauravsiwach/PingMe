import React, { useState } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0 16px;
`;

const List = styled.ul`
  width: 100%;
  background: transparent;
  padding: 0;
  margin: 0;
  list-style: none;
`;

const ListItem = styled.li`
  display: flex;
  align-items: center;
  padding: 16px 12px;
  cursor: pointer;
  border-radius: 12px;
  margin-bottom: 4px;
  transition: background 0.2s;
  position: relative;
  &:hover {
    background: rgba(79, 140, 255, 0.08);
  }
`;

const Avatar = styled.img`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 16px;
  background: #e3e3e3;
`;

const AvatarFallback = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  margin-right: 16px;
  background: ${props => props.theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1.3rem;
  text-transform: uppercase;
`;

const FriendInfo = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
`;

const TopRow = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 4px;
`;

const FriendName = styled.span`
  font-weight: 600;
  font-size: 1rem;
  color: ${props => props.theme.colors.text};
  flex: 1;
`;

const Time = styled.span`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.muted};
  margin-left: auto;
`;

const LastMessage = styled.span`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.muted};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 180px;
`;

const NotificationBadge = styled.div`
  position: absolute;
  top: 12px;
  right: 12px;
  background: #ff4757;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
`;

const ChatList = ({ friends, onSelect }) => {
  const FriendItem = ({ friend, onClick }) => {
    const [imageError, setImageError] = useState(false);
    
    // Get first character of name for avatar fallback
    const getFirstChar = (name) => {
      if (!name) return '?';
      return name.charAt(0).toUpperCase();
    };

    // Handle image loading error
    const handleImageError = () => {
      setImageError(true);
    };

    // Reset image error when friend changes
    React.useEffect(() => {
      setImageError(false);
    }, [friend]);

    return (
      <ListItem onClick={onClick}>
        {friend.avatar && !imageError ? (
          <Avatar 
            src={friend.avatar} 
            alt={friend.name}
            onError={handleImageError}
          />
        ) : (
          <AvatarFallback>
            {getFirstChar(friend.name)}
          </AvatarFallback>
        )}
        <FriendInfo>
          <TopRow>
            <FriendName>{friend.name}</FriendName>
            <Time>{friend.time || '2h'}</Time>
          </TopRow>
          <LastMessage>{friend.lastMessage || 'Hey there!'}</LastMessage>
        </FriendInfo>
        {friend.unreadCount && (
          <NotificationBadge>{friend.unreadCount}</NotificationBadge>
        )}
      </ListItem>
    );
  };

  return (
    <Container>
      <List>
        {friends.map((friend, idx) => (
          <FriendItem 
            key={friend.id || idx} 
            friend={friend}
            onClick={() => onSelect(friend)}
          />
        ))}
      </List>
    </Container>
  );
};

export default ChatList;
