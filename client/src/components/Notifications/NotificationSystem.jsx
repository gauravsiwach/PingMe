import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const NotificationContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
  max-width: 400px;
`;

const NotificationItem = styled.div`
  background: ${props => props.theme.colors.sidebar};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius};
  box-shadow: ${props => props.theme.shadow};
  padding: 16px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  animation: slideIn 0.3s ease-out;
  cursor: pointer;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateX(-4px);
  }

  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;

const Avatar = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  background: ${props => props.theme.colors.primary};
`;

const DefaultAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${props => props.theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 16px;
`;

const NotificationContent = styled.div`
  flex: 1;
`;

const NotificationTitle = styled.div`
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const NotificationMessage = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.muted};
  line-height: 1.4;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.muted};
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: ${props => props.theme.colors.border};
    color: ${props => props.theme.colors.text};
  }
`;

const NotificationBadge = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  background: ${props => props.theme.colors.accent};
  color: white;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  z-index: 1001;
  cursor: pointer;
  box-shadow: ${props => props.theme.shadow};
`;

const NotificationSystem = ({ 
  notifications, 
  onNotificationClick, 
  onNotificationClose,
  unreadCount,
  showNotificationList,
  onToggleNotificationList 
}) => {
  const [displayedNotifications, setDisplayedNotifications] = useState([]);

  useEffect(() => {
    if (showNotificationList) {
      setDisplayedNotifications(notifications);
    } else {
      // Show only recent notifications (last 3) when not in list mode
      setDisplayedNotifications(notifications.slice(-3));
    }
  }, [notifications, showNotificationList]);

  const handleNotificationClick = (notification) => {
    onNotificationClick(notification);
    onNotificationClose(notification.id);
  };

  const getNotificationMessage = (notification) => {
    switch (notification.type) {
      case 'new_user':
        return `${notification.data.name} joined PingMe`;
      case 'new_message':
        return `${notification.data.senderName}: ${notification.data.content}`;
      case 'user_online':
        return `${notification.data.name} is now online`;
      case 'user_offline':
        return `${notification.data.name} went offline`;
      default:
        return notification.message || 'New notification';
    }
  };

  const getNotificationTitle = (notification) => {
    switch (notification.type) {
      case 'new_user':
        return 'New User';
      case 'new_message':
        return 'New Message';
      case 'user_online':
        return 'User Online';
      case 'user_offline':
        return 'User Offline';
      default:
        return 'Notification';
    }
  };

  if (showNotificationList) {
    return (
      <NotificationContainer>
        {displayedNotifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            onClick={() => handleNotificationClick(notification)}
          >
            {notification.data?.avatar ? (
              <Avatar src={notification.data.avatar} alt={notification.data.name} />
            ) : (
              <DefaultAvatar>
                {(notification.data?.name || notification.data?.senderName || 'U').charAt(0).toUpperCase()}
              </DefaultAvatar>
            )}
            <NotificationContent>
              <NotificationTitle>{getNotificationTitle(notification)}</NotificationTitle>
              <NotificationMessage>{getNotificationMessage(notification)}</NotificationMessage>
            </NotificationContent>
            <CloseButton onClick={(e) => {
              e.stopPropagation();
              onNotificationClose(notification.id);
            }}>
              ✕
            </CloseButton>
          </NotificationItem>
        ))}
      </NotificationContainer>
    );
  }

  return (
    <>
      {unreadCount > 0 && (
        <NotificationBadge onClick={onToggleNotificationList}>
          {unreadCount > 99 ? '99+' : unreadCount}
        </NotificationBadge>
      )}
      <NotificationContainer>
        {displayedNotifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            onClick={() => handleNotificationClick(notification)}
          >
            {notification.data?.avatar ? (
              <Avatar src={notification.data.avatar} alt={notification.data.name} />
            ) : (
              <DefaultAvatar>
                {(notification.data?.name || notification.data?.senderName || 'U').charAt(0).toUpperCase()}
              </DefaultAvatar>
            )}
            <NotificationContent>
              <NotificationTitle>{getNotificationTitle(notification)}</NotificationTitle>
              <NotificationMessage>{getNotificationMessage(notification)}</NotificationMessage>
            </NotificationContent>
            <CloseButton onClick={(e) => {
              e.stopPropagation();
              onNotificationClose(notification.id);
            }}>
              ✕
            </CloseButton>
          </NotificationItem>
        ))}
      </NotificationContainer>
    </>
  );
};

export default NotificationSystem;