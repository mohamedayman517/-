import React, { useState, useEffect } from "react";
import {
  showDeleteConfirm,
  showMarkAllReadConfirm,
  showDeleteSuccess,
  showUpdateSuccess,
  showError,
} from "../utils/alerts";
import "./NotificationsPage.css";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, unread, read
  const [typeFilter, setTypeFilter] = useState("all"); // all, new_course, booking, exam, grade

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await fetch("http://localhost:5000/api/notifications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await fetch(
        `http://localhost:5000/api/notifications/${notificationId}/read`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setNotifications((prev) =>
          prev.map((notif) =>
            notif._id === notificationId ? { ...notif, read: true } : notif
          )
        );
      }
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  // Delete notification
  const deleteNotification = async (notificationId) => {
    const result = await showDeleteConfirm("الإشعار");
    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        showError("يرجى تسجيل الدخول أولاً");
        return;
      }

      const response = await fetch(
        `http://localhost:5000/api/notifications/${notificationId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        setNotifications((prev) =>
          prev.filter((notif) => notif._id !== notificationId)
        );
        showDeleteSuccess("الإشعار");
      }
    } catch (error) {
      console.error("Error deleting notification:", error);
      showError("تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً");
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    const result = await showMarkAllReadConfirm();
    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        showError("يرجى تسجيل الدخول أولاً");
        return;
      }

      const unreadNotifications = notifications.filter((notif) => !notif.read);

      for (const notif of unreadNotifications) {
        await fetch(
          `http://localhost:5000/api/notifications/${notif._id}/read`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }

      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, read: true }))
      );

      showUpdateSuccess("تم تحديد جميع الإشعارات كمقروءة");
    } catch (error) {
      console.error("Error marking all as read:", error);
      showError("تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً");
    }
  };

  // Filter notifications
  const filteredNotifications = notifications.filter((notif) => {
    // Filter by read status
    if (filter === "unread" && notif.read) return false;
    if (filter === "read" && !notif.read) return false;

    // Filter by type
    if (typeFilter !== "all" && notif.type !== typeFilter) return false;

    return true;
  });

  // Format notification time
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 1) return "🕐 الآن";
    if (diffInMinutes < 60) return `🕐 منذ ${diffInMinutes} دقيقة`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `🕐 منذ ${diffInHours} ساعة`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return "📅 أمس";
    if (diffInDays < 7) return `📅 منذ ${diffInDays} أيام`;

    // تنسيق التاريخ بشكل أجمل للتواريخ القديمة
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    };
    return `📅 ${date.toLocaleDateString("ar-EG", options)}`;
  };

  // Get notification icon and color based on type
  const getNotificationStyle = (type) => {
    switch (type) {
      case "new_course":
        return { icon: "🎓", color: "#28a745", bgColor: "#d4edda" };
      case "booking":
        return { icon: "✅", color: "#007bff", bgColor: "#d1ecf1" };
      case "exam":
        return { icon: "📝", color: "#ffc107", bgColor: "#fff3cd" };
      case "grade":
        return { icon: "🏆", color: "#17a2b8", bgColor: "#d1ecf1" };
      default:
        return { icon: "🔔", color: "#6c757d", bgColor: "#f8f9fa" };
    }
  };

  // Get type name in Arabic
  const getTypeName = (type) => {
    switch (type) {
      case "new_course":
        return "🎓 كورس جديد";
      case "booking":
        return "✅ حالة التسجيل";
      case "exam":
        return "📝 امتحان جديد";
      case "grade":
        return "🏆 النتائج";
      default:
        return "🔔 إشعار عام";
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  if (loading) {
    return (
      <div className="notifications-page">
        <div className="loading">
          <div className="spinner"></div>
          <p>جاري تحميل الإشعارات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <h1>الإشعارات</h1>
        <div className="notifications-actions">
          <button className="refresh-btn" onClick={fetchNotifications}>
            🔄 تحديث
          </button>
          {notifications.some((notif) => !notif.read) && (
            <button className="mark-all-read-btn" onClick={markAllAsRead}>
              ✓ تحديد الكل كمقروء
            </button>
          )}
        </div>
      </div>

      <div className="notifications-filters">
        <div className="filter-group">
          <label>الحالة:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">الكل</option>
            <option value="unread">غير مقروء</option>
            <option value="read">مقروء</option>
          </select>
        </div>

        <div className="filter-group">
          <label>النوع:</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">الكل</option>
            <option value="new_course">كورس جديد</option>
            <option value="booking">حجز</option>
            <option value="exam">امتحان</option>
            <option value="grade">درجة</option>
          </select>
        </div>
      </div>

      <div className="notifications-stats">
        <div className="stat">
          <span className="stat-number">{notifications.length}</span>
          <span className="stat-label">إجمالي الإشعارات</span>
        </div>
        <div className="stat">
          <span className="stat-number">
            {notifications.filter((n) => !n.read).length}
          </span>
          <span className="stat-label">غير مقروء</span>
        </div>
        <div className="stat">
          <span className="stat-number">{filteredNotifications.length}</span>
          <span className="stat-label">المعروضة</span>
        </div>
      </div>

      <div className="notifications-list">
        {filteredNotifications.length === 0 ? (
          <div className="no-notifications">
            <div className="no-notifications-icon">🔔</div>
            <h3>لا توجد إشعارات</h3>
            <p>لا توجد إشعارات تطابق المرشحات المحددة</p>
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            const style = getNotificationStyle(notification.type);
            return (
              <div
                key={notification._id}
                className={`notification-card ${
                  !notification.read ? "unread" : ""
                }`}
                onClick={() =>
                  !notification.read && markAsRead(notification._id)
                }
              >
                <div
                  className="notification-icon"
                  style={{ backgroundColor: style.bgColor }}
                >
                  {style.icon}
                </div>
                <div className="notification-content">
                  <div className="notification-header-card">
                    <h3 className="notification-title">{notification.title}</h3>
                    <div className="notification-meta">
                      <span
                        className="notification-type"
                        style={{ color: style.color }}
                      >
                        {getTypeName(notification.type)}
                      </span>
                      <span className="notification-time">
                        {formatTime(notification.createdAt)}
                      </span>
                    </div>
                  </div>
                  <p className="notification-message">{notification.message}</p>
                  <div className="notification-actions">
                    {!notification.read && (
                      <button
                        className="mark-read-btn"
                        onClick={() => markAsRead(notification._id)}
                        title="تحديد كمقروء"
                      >
                        ✓ تم القراءة
                      </button>
                    )}
                    <button
                      className="delete-btn"
                      onClick={() => deleteNotification(notification._id)}
                      title="حذف الإشعار"
                    >
                      🗑️ حذف
                    </button>
                  </div>
                </div>
                {!notification.read && <div className="unread-indicator"></div>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
