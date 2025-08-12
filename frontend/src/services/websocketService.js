import React from 'react';
import { getAuthToken } from '../utils/auth';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.subscribers = new Set();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000; // 3 seconds
    this.isConnected = false;
    this.pingInterval = null;
    this.reconnectTimeout = null;
  }

  // Setup WebSocket event handlers
  setupEventHandlers() {
    if (!this.socket) return;
    
    this.socket.onopen = () => {
      console.log('WebSocket connected');
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.notifySubscribers('connect', { isConnected: true });
      this.startPingPong();
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('WebSocket message received:', data);
        this.handleMessage(data);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    this.socket.onclose = (event) => {
      console.log(`WebSocket disconnected. Code: ${event.code}, Reason: ${event.reason || 'No reason provided'}`);
      this.isConnected = false;
      this.socket = null;
      
      this.notifySubscribers('disconnect', { 
        isConnected: false, 
        code: event.code, 
        reason: event.reason 
      });
      
      // Only attempt to reconnect if this wasn't an intentional disconnect
      if (event.code !== 1000) { // 1000 = Normal closure
        this.handleReconnect();
      }
    };

    this.socket.onerror = (error) => {
      console.error('WebSocket error:', error);
      this.notifySubscribers('error', { error });
    };
  }

  // Connect to WebSocket server
  connect() {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected');
      return;
    }

    // Clean up any existing connection
    this.disconnect();

    const token = getAuthToken();
    if (!token) {
      console.warn('No auth token available. WebSocket connection deferred.');
      // Try again after a delay if we expect to get a token later
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        setTimeout(() => this.connect(), this.reconnectDelay);
      }
      return;
    }

    try {
      // Use the same host as the API URL for WebSocket connection
      let wsHost, wsProtocol;
      
      // Try to get API URL from environment or use current host
      const apiUrl = process.env.REACT_APP_API_URL || window.location.origin;
      try {
        const url = new URL(apiUrl);
        wsHost = url.host;
        wsProtocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      } catch (e) {
        console.error('Invalid API URL:', apiUrl, 'Falling back to window.location');
        wsHost = window.location.host;
        wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      }
      
      // Ensure we have a valid host
      if (!wsHost) {
        console.error('Could not determine WebSocket host');
        this.handleReconnect();
        return;
      }
      
      // Construct WebSocket URL
      const wsPath = '/ws';
      const wsUrl = `${wsProtocol}//${wsHost}${wsPath}?token=${token}&_t=${Date.now()}`; // Add timestamp to prevent caching
      
      console.log('Connecting to WebSocket:', wsUrl);
      
      // Create new WebSocket connection with error handling
      this.socket = new WebSocket(wsUrl);
      this.socket.binaryType = 'arraybuffer';
      
      // Set up event handlers
      this.setupEventHandlers();
      
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
      this.handleReconnect();
    }
  }

  // Start ping-pong to keep connection alive
  startPingPong() {
    // Clear any existing ping interval
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
    }

    // Send a ping every 25 seconds (server timeout is typically 30s)
    this.pingInterval = setInterval(() => {
      if (this.isConnected && this.socket && this.socket.readyState === WebSocket.OPEN) {
        try {
          this.socket.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
        } catch (error) {
          console.error('Error sending ping:', error);
        }
      }
    }, 25000);
  }

  // Handle reconnection logic
  handleReconnect() {
    // Clear any existing reconnection timeout
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.warn('Max reconnection attempts reached');
      this.notifySubscribers('reconnect_failed', { 
        message: 'Failed to reconnect to server',
        attempts: this.reconnectAttempts
      });
      return;
    }

    this.reconnectAttempts++;
    
    // Exponential backoff with jitter
    const baseDelay = Math.min(
      this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1), 
      30000 // Max 30s delay
    );
    
    // Add some jitter to prevent thundering herd
    const jitter = Math.random() * 1000; // Up to 1 second jitter
    const delay = Math.floor(baseDelay + jitter);
    
    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    // Notify subscribers about reconnection attempt
    this.notifySubscribers('reconnecting', { 
      attempt: this.reconnectAttempts,
      maxAttempts: this.maxReconnectAttempts,
      nextAttemptIn: delay
    });
    
    // Schedule reconnection attempt
    this.reconnectTimeout = setTimeout(() => {
      console.log('Attempting to reconnect now...');
      this.connect();
    }, delay);
  }

  // Connect to WebSocket server
  connect() {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected');
      return;
    }

    // Clean up any existing connection
    this.disconnect();

    const token = getAuthToken();
    if (!token) {
      console.warn('No auth token available. WebSocket connection deferred.');
      // Try again after a delay if we expect to get a token later
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        setTimeout(() => this.connect(), this.reconnectDelay);
      }
      return;
    }

    try {
      // Use the same host as the API URL for WebSocket connection
      let wsHost, wsProtocol;
      
      // Try to get API URL from environment or use current host
      const apiUrl = process.env.REACT_APP_API_URL || window.location.origin;
      try {
        const url = new URL(apiUrl);
        wsHost = url.host;
        wsProtocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      } catch (e) {
        console.error('Invalid API URL:', apiUrl, 'Falling back to window.location');
        wsHost = window.location.host;
        wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      }
      
      // Ensure we have a valid host
      if (!wsHost) {
        console.error('Could not determine WebSocket host');
        this.handleReconnect();
        return;
      }
      
      // Construct WebSocket URL
      const wsPath = '/ws';
      const wsUrl = `${wsProtocol}//${wsHost}${wsPath}?token=${token}&_t=${Date.now()}`; // Add timestamp to prevent caching
      
      console.log('Connecting to WebSocket:', wsUrl);
      
      // Create new WebSocket connection with error handling
      this.socket = new WebSocket(wsUrl);
      this.socket.binaryType = 'arraybuffer';
      
      // Set up event handlers
      this.setupEventHandlers();
      
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
      this.handleReconnect();
    }
  }

  // Start ping-pong to keep connection alive
  startPingPong() {
    // Clear any existing ping interval
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
    }

    // Send a ping every 25 seconds (server timeout is typically 30s)
    this.pingInterval = setInterval(() => {
      if (this.isConnected && this.socket && this.socket.readyState === WebSocket.OPEN) {
        try {
          this.socket.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
        } catch (error) {
          console.error('Error sending ping:', error);
        }
      }
    }, 25000);
  }

  // Handle reconnection logic
  handleReconnect() {
    // Clear any existing reconnection timeout
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.warn('Max reconnection attempts reached');
      this.notifySubscribers('reconnect_failed', { 
        message: 'Failed to reconnect to server',
        attempts: this.reconnectAttempts
      });
      return;
    }

    this.reconnectAttempts++;
    
    // Exponential backoff with jitter
    const baseDelay = Math.min(
      this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1), 
      30000 // Max 30s delay
    );
    
    // Add some jitter to prevent thundering herd
    const jitter = Math.random() * 1000; // Up to 1 second jitter
    const delay = Math.floor(baseDelay + jitter);
    
    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    // Notify subscribers about reconnection attempt
    this.notifySubscribers('reconnecting', { 
      attempt: this.reconnectAttempts,
      maxAttempts: this.maxReconnectAttempts,
      nextAttemptIn: delay
    });
    
    // Schedule reconnection attempt
    this.reconnectTimeout = setTimeout(() => {
      console.log('Attempting to reconnect now...');
      this.connect();
    }, delay);
  }

  // Disconnect from WebSocket server
  disconnect() {
    // Clear any pending reconnection attempts
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    // Clear ping interval
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }

    // Close WebSocket connection if it exists
    if (this.socket) {
      try {
        // Only try to close if the connection is open or connecting
        if (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING) {
          this.socket.close(1000, 'User initiated disconnect');
        }
      } catch (error) {
        console.error('Error while closing WebSocket:', error);
      } finally {
        this.socket = null;
      }
    }
    
    this.isConnected = false;
    this.reconnectAttempts = 0;
    
    // Notify subscribers about the disconnection
    this.notifySubscribers('disconnect', { 
      isConnected: false, 
      code: 1000, 
      reason: 'User initiated disconnect' 
    });
    
    console.log('WebSocket disconnected and cleaned up');
  }

  // Handle incoming messages
  handleMessage(data) {
    // Skip processing dev server messages
    if (data.type === 'hot' || data.type === 'liveReload' || data.type === 'refresh') {
      return; // Skip processing dev server messages
    }
    
    console.log('Processing WebSocket message:', data);
    
    try {
      switch (data.type) {
        case 'notification':
          // Handle new notification
          this.notifySubscribers('notification', data);
          
          // Show desktop notification if not in focus
          if (document.visibilityState !== 'visible') {
            this.showDesktopNotification(data);
          }
          break;
          
        case 'unread_count':
          // Update unread count
          this.notifySubscribers('unread_count', { 
            count: parseInt(data.count, 10) || 0 
          });
          break;
          
        case 'pong':
          // Handle pong response to ping
          console.debug('Received pong from server');
          break;
          
        case 'error':
          console.error('WebSocket server error:', data.message || 'Unknown error');
          this.notifySubscribers('error', { 
            message: data.message || 'WebSocket server error',
            code: data.code
          });
          break;
          
        default:
          console.warn('Unknown WebSocket message type:', data.type, data);
          this.notifySubscribers('message', data);
      }
    } catch (error) {
      console.error('Error handling WebSocket message:', error, data);
    }
  }
  
  // Show desktop notification for new messages
  showDesktopNotification(notification) {
    // Check if the browser supports notifications
    if (!('Notification' in window)) {
      console.log('This browser does not support desktop notifications');
      return;
    }
    
    // Check if notification permissions are already granted
    if (Notification.permission === 'granted') {
      this.createNotification(notification);
    } 
    // Otherwise, ask the user for permission
    else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          this.createNotification(notification);
        }
      });
    }
  }
  
  // Create and show a desktop notification
  createNotification(notification) {
    const { title = 'إشعار جديد', body } = notification;
    
    const notificationOptions = {
      body,
      icon: '/logo192.png',
      dir: 'rtl', // Right-to-left for Arabic
      lang: 'ar'  // Arabic language
    };
    
    const notificationInstance = new Notification(title, notificationOptions);
    
    // Handle notification click
    notificationInstance.onclick = () => {
      // Focus the window
      window.focus();
      // Close the notification
      notificationInstance.close();
      // Notify subscribers about the notification click
      this.notifySubscribers('notification_click', { notification });
    };
  }

  // Mark notification as read
  async markAsRead(notificationId) {
    try {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to mark notification as read');
      }
      
      // Notify subscribers that a notification was marked as read
      this.notifySubscribers('notification_read', { notificationId });
      
      return true;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return false;
    }
  }

  // Mark all notifications as read
  async markAllAsRead() {
    try {
      const response = await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to mark all notifications as read');
      }
      
      // Notify subscribers that all notifications were marked as read
      this.notifySubscribers('all_notifications_read');
      
      return true;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      return false;
    }
  }

  // Subscribe to WebSocket events
  subscribe(callback) {
    this.subscribers.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.subscribers.delete(callback);
    };
  }

  // Unsubscribe from WebSocket events
  unsubscribe(callback) {
    this.subscribers.delete(callback);
  }

  // Notify all subscribers of an event
  notifySubscribers(event, data = {}) {
    for (const callback of this.subscribers) {
      try {
        callback(event, data);
      } catch (error) {
        console.error('Error in WebSocket subscriber callback:', error);
      }
    }
  }

  // Send a message through the WebSocket
  send(message) {
    if (this.isConnected && this.socket && this.socket.readyState === WebSocket.OPEN) {
      try {
        const messageStr = typeof message === 'string' ? message : JSON.stringify(message);
        this.socket.send(messageStr);
        return true;
      } catch (error) {
        console.error('Error sending WebSocket message:', error);
        return false;
      }
    } else {
      console.warn('Cannot send message - WebSocket is not connected');
      return false;
    }
  }
}

// Create a singleton instance
const webSocketService = new WebSocketService();

// Export a hook for components to use the WebSocket service
export const useWebSocket = (callback) => {
  const [isConnected, setIsConnected] = React.useState(webSocketService.isConnected);
  const [lastMessage, setLastMessage] = React.useState(null);
  const [error, setError] = React.useState(null);
  
  React.useEffect(() => {
    // Subscribe to WebSocket events
    const handleWebSocketEvent = (event, data) => {
      switch (event) {
        case 'connect':
          setIsConnected(true);
          setError(null);
          break;
          
        case 'disconnect':
          setIsConnected(false);
          break;
          
        case 'error':
          setError(data.error || 'WebSocket error occurred');
          break;
          
        case 'notification':
        case 'unread_count':
          // Update last message for these events
          setLastMessage({ type: event, data });
          break;
          
        default:
          // For all other events, just update last message
          setLastMessage({ type: event, data });
      }
      
      // Call the provided callback if it exists
      if (typeof callback === 'function') {
        callback(event, data);
      }
    };
    
    // Subscribe to the WebSocket service
    const unsubscribe = webSocketService.subscribe(handleWebSocketEvent);
    
    // Connect to WebSocket if not already connected
    if (!webSocketService.isConnected) {
      webSocketService.connect();
    }
    
    // Clean up on unmount
    return () => {
      unsubscribe();
    };
  }, [callback]);
  
  // Return the WebSocket service and state
  return {
    isConnected,
    lastMessage,
    error,
    send: webSocketService.send.bind(webSocketService),
    markAsRead: webSocketService.markAsRead?.bind(webSocketService),
    markAllAsRead: webSocketService.markAllAsRead?.bind(webSocketService)
  };
};

export default webSocketService;
