const express = require("express");
const Notification = require("../models/Notification");
const jwt = require("jsonwebtoken");

const router = express.Router();

// Middleware: authenticate and attach user
function auth(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ msg: "No token" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "devsecret");
    next();
  } catch (err) {
    console.error("Token verification error:", err);
    res.status(401).json({ msg: "Invalid token" });
  }
}

// Get WebSocket service from app
const getWebSocketService = (req) => {
  return req.app.get("websocket");
};

// Get all notifications for user
router.get("/", auth, async (req, res) => {
  try {
    const { limit = 50, read } = req.query;
    const query = { userId: req.user.id };

    // Add read status filter if provided
    if (read === "true" || read === "false") {
      query.read = read === "true";
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json(notifications);
  } catch (err) {
    console.error("Error fetching notifications:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// Get notifications for teacher/professor
router.get("/teacher", auth, async (req, res) => {
  try {
    // Only allow professors to access this endpoint
    if (req.user.role !== "professor") {
      return res.status(403).json({ msg: "Access denied. Professors only." });
    }

    const { limit = 50, read, type } = req.query;
    const query = { userId: req.user.id };

    // Add read status filter if provided
    if (read === "true" || read === "false") {
      query.read = read === "true";
    }

    // Add type filter if provided
    if (type && type !== "all") {
      query.type = type;
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    console.log(
      `✅ Fetched ${notifications.length} notifications for professor ${req.user.id}`
    );
    res.json(notifications);
  } catch (err) {
    console.error("Error fetching teacher notifications:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// Get unread notifications count
router.get("/unread-count", auth, async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      userId: req.user.id,
      read: false,
    });
    res.json({ count });
  } catch (err) {
    console.error("Error fetching unread count:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// Mark notification as read
router.put("/:id/read", auth, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) return res.status(404).json({ msg: "Not found" });

    // Notify via WebSocket
    const webSocketService = getWebSocketService(req);
    if (webSocketService) {
      webSocketService.sendUnreadCount(req.user.id);
    }

    res.json(notification);
  } catch (err) {
    console.error("Error marking notification as read:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// Mark all notifications as read
router.put("/mark-all-read", auth, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.id, read: false },
      { read: true, readAt: new Date() }
    );

    // Notify via WebSocket
    const webSocketService = getWebSocketService(req);
    if (webSocketService) {
      webSocketService.sendUnreadCount(req.user.id);
    }

    res.json({ success: true, message: "All notifications marked as read" });
  } catch (err) {
    console.error("Error marking all notifications as read:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// Create a new notification
router.post("/", auth, async (req, res) => {
  try {
    const { userId, title, message, type, metadata } = req.body;

    // If user is not admin/professor, they can only create notifications for themselves
    if (req.user.role !== "professor" && userId !== req.user.id) {
      return res.status(403).json({
        msg: "Not authorized to create notifications for other users",
      });
    }

    const notification = new Notification({
      userId,
      title,
      message,
      type: type || "info", // Default to 'info' if not specified
      metadata: metadata || {},
      read: false,
    });

    await notification.save();

    // Notify via WebSocket
    const webSocketService = getWebSocketService(req);
    if (webSocketService) {
      webSocketService.sendNotification(notification);
    }

    res.status(201).json(notification);
  } catch (err) {
    console.error("Error creating notification:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// Professor: send notification to student
router.post("/send", auth, async (req, res) => {
  if (req.user.role !== "professor") {
    return res.status(403).json({ msg: "Not allowed" });
  }

  try {
    const { userId, type, title, message, courseId, metadata } = req.body;

    const notification = new Notification({
      userId,
      type: type || "info",
      title,
      message,
      courseId,
      metadata: metadata || {},
      read: false,
      createdAt: new Date(),
    });

    await notification.save();

    // Notify via WebSocket
    const webSocketService = getWebSocketService(req);
    if (webSocketService) {
      webSocketService.sendNotification(notification);
    }

    res.status(201).json(notification);
  } catch (err) {
    console.error("Error sending notification:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// Send notification to multiple users (e.g., all students in a course)
router.post("/broadcast", auth, async (req, res) => {
  if (req.user.role !== "professor") {
    return res.status(403).json({ msg: "Not allowed" });
  }

  try {
    const { userIds, type, title, message, courseId, metadata } = req.body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ msg: "User IDs array is required" });
    }

    const notifications = userIds.map((userId) => ({
      userId,
      type: type || "info",
      title,
      message: message.replace(/\[اسم الطالب\]/g, "الطالب"),
      courseId,
      metadata: metadata || {},
      read: false,
      createdAt: new Date(),
    }));

    // Insert all notifications at once
    const created = await Notification.insertMany(notifications);

    // Notify each user via WebSocket
    const webSocketService = getWebSocketService(req);
    if (webSocketService) {
      created.forEach((notification) => {
        webSocketService.sendNotification(notification);
      });
    }

    res.status(201).json({
      success: true,
      count: created.length,
      notifications: created,
    });
  } catch (err) {
    console.error("Error broadcasting notifications:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// Mark all notifications as read
router.put("/mark-all-read", auth, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.id, read: false },
      { read: true, readAt: new Date() }
    );

    res.json({ msg: "All notifications marked as read" });
  } catch (err) {
    console.error("Error marking all notifications as read:", err);
    res.status(500).json({ msg: "Server error", err });
  }
});

// Delete all notifications for user
router.delete("/", auth, async (req, res) => {
  try {
    const result = await Notification.deleteMany({
      userId: req.user.id,
    });

    console.log(
      `✅ Deleted ${result.deletedCount} notifications for user ${req.user.id}`
    );
    res.json({
      msg: "All notifications deleted successfully",
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    console.error("Error deleting all notifications:", err);
    res.status(500).json({ msg: "Server error", err });
  }
});

// Delete notification
router.delete("/:id", auth, async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!notification) {
      return res.status(404).json({ msg: "Notification not found" });
    }

    res.json({ msg: "Notification deleted successfully" });
  } catch (err) {
    console.error("Error deleting notification:", err);
    res.status(500).json({ msg: "Server error", err });
  }
});

module.exports = router;
