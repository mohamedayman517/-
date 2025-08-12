const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const Notification = require('../models/Notification');

class WebSocketService {
  constructor(server) {
    console.log('Initializing WebSocket server...');
    try {
      this.wss = new WebSocket.Server({ 
        server, 
        path: '/ws',
        clientTracking: true,
        perMessageDeflate: {
          zlibDeflateOptions: {
            chunkSize: 1024,
            memLevel: 7,
            level: 3
          },
          zlibInflateOptions: {
            chunkSize: 10 * 1024
          },
          clientNoContextTakeover: true,
          serverNoContextTakeover: true,
          serverMaxWindowBits: 10,
          concurrencyLimit: 10,
          threshold: 1024
        }
      });
      this.clients = new Map(); // userId -> WebSocket
      this.setupWebSocket();
      console.log('WebSocket server initialized on path /ws');
    } catch (error) {
      console.error('Failed to initialize WebSocket server:', error);
      throw error;
    }
  }

  setupWebSocket() {
    this.wss.on('connection', (ws, req) => {
      const clientIp = req.socket.remoteAddress;
      console.log(`New WebSocket connection from ${clientIp}`);
      
      try {
        // Extract token from query parameters
        const url = new URL(`ws://dummy${req.url}`);
        const token = url.searchParams.get('token');
        
        if (!token) {
          console.error('WebSocket connection rejected: No token provided');
          ws.close(1008, 'Authentication token required');
          return;
        }

        // Verify JWT token
        let decoded;
        try {
          decoded = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
        } catch (jwtError) {
          console.error('WebSocket JWT verification failed:', jwtError.message);
          ws.close(1008, 'Invalid authentication token');
          return;
        }
        
        const userId = decoded.id;
        console.log(`WebSocket authenticated for user ${userId}`);

        // Store the WebSocket connection
        this.clients.set(userId, ws);

        // Send existing unread notifications count
        this.sendUnreadCount(userId);

        // Handle client disconnection
        ws.on('close', () => {
          this.clients.delete(userId);
        });

        // Handle incoming messages (if needed)
        ws.on('message', (message) => {
          this.handleMessage(userId, message);
        });

        // Handle errors
        ws.on('error', (error) => {
          console.error('WebSocket error:', error);
          ws.close();
        });

      } catch (error) {
        console.error('WebSocket connection error:', error);
        ws.close(1008, 'Invalid authentication token');
      }
    });
  }

  async sendUnreadCount(userId) {
    try {
      const count = await Notification.countDocuments({
        userId,
        read: false
      });
      
      this.sendToUser(userId, {
        type: 'unread_count',
        count
      });
    } catch (error) {
      console.error('Error sending unread count:', error);
    }
  }

  async sendNotification(notification) {
    // Save notification to database
    const savedNotification = await notification.save();
    
    // Send real-time update to the user
    this.sendToUser(notification.userId.toString(), {
      type: 'new_notification',
      notification: savedNotification
    });

    // Update unread count for the user
    this.sendUnreadCount(notification.userId);
  }

  sendToUser(userId, message) {
    const ws = this.clients.get(userId.toString());
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  broadcastToRole(role, message) {
    // In a real app, you'd need to maintain a mapping of user roles to connections
    console.log(`Broadcasting to role ${role}:`, message);
    // Implementation depends on how you track user roles in WebSocket connections
  }

  handleMessage(userId, message) {
    try {
      const data = JSON.parse(message);
      console.log(`Message from user ${userId}:`, data);
      
      // Handle different types of WebSocket messages here
      switch (data.type) {
        case 'ping':
          this.sendToUser(userId, { type: 'pong' });
          break;
        // Add more message types as needed
      }
    } catch (error) {
      console.error('Error handling WebSocket message:', error);
    }
  }
}

module.exports = WebSocketService;
