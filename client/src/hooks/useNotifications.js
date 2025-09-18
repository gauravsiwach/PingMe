import { useState, useRef, useCallback } from 'react';

const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [showNotificationList, setShowNotificationList] = useState(false);
  const notificationIdRef = useRef(0);

  const addNotification = useCallback((notification) => {
    const id = notificationIdRef.current++;
    const newNotification = {
      id,
      timestamp: Date.now(),
      ...notification
    };

    setNotifications(prev => {
      // Keep only last 50 notifications to prevent memory issues
      const updated = [...prev, newNotification].slice(-50);
      return updated;
    });

    // Auto-remove notification after 5 seconds if not persistent
    if (!notification.persistent) {
      setTimeout(() => {
        removeNotification(id);
      }, 5000);
    }

    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const markAsRead = useCallback((id) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  const toggleNotificationList = useCallback(() => {
    setShowNotificationList(prev => !prev);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Notification helper methods
  const addUserJoinedNotification = useCallback((userData) => {
    return addNotification({
      type: 'new_user',
      data: userData,
      read: false,
      persistent: false
    });
  }, [addNotification]);

  const addMessageNotification = useCallback((messageData, conversationId) => {
    return addNotification({
      type: 'new_message',
      data: messageData,
      conversationId,
      read: false,
      persistent: true // Keep message notifications until user reads them
    });
  }, [addNotification]);

  const addUserOnlineNotification = useCallback((userData) => {
    return addNotification({
      type: 'user_online',
      data: userData,
      read: false,
      persistent: false
    });
  }, [addNotification]);

  const addUserOfflineNotification = useCallback((userData) => {
    return addNotification({
      type: 'user_offline',
      data: userData,
      read: false,
      persistent: false
    });
  }, [addNotification]);

  const handleNotificationClick = useCallback((notification) => {
    markAsRead(notification.id);
    
    // Handle different notification types
    switch (notification.type) {
      case 'new_message':
        // Return conversation ID so parent can navigate to conversation
        return { action: 'open_conversation', conversationId: notification.conversationId };
      case 'new_user':
        // Return user data so parent can initiate chat
        return { action: 'open_user_chat', userData: notification.data };
      default:
        return null;
    }
  }, [markAsRead]);

  return {
    notifications,
    unreadCount,
    showNotificationList,
    addNotification,
    removeNotification,
    clearAllNotifications,
    markAsRead,
    toggleNotificationList,
    handleNotificationClick,
    // Helper methods
    addUserJoinedNotification,
    addMessageNotification,
    addUserOnlineNotification,
    addUserOfflineNotification
  };
};

export default useNotifications;