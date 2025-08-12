import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { FaBell, FaCheck, FaTrash, FaFilter, FaSync } from "react-icons/fa";
import formatDistanceToNow from "date-fns/formatDistanceToNow";
import ar from "date-fns/locale/ar";
import { format } from "date-fns";
import { apiRequest } from "../../utils/apiRequest";
import {
  showDeleteConfirm,
  showMarkAllReadConfirm,
  showDeleteSuccess,
  showUpdateSuccess,
  showError,
} from "../../utils/alerts";
import "./NotificationCenter.css";

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, unread, read
  const [typeFilter, setTypeFilter] = useState("all");
  const { user } = useAuth();

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await apiRequest("/api/notifications/teacher", {
        method: "GET",
      });
      if (response) {
        setNotifications(response);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  // Mark notification as read
  const markAsRead = async (id) => {
    try {
      await apiRequest(`/api/notifications/${id}/read`, {
        method: "PUT",
      });
      setNotifications(
        notifications.map((notif) =>
          notif._id === id ? { ...notif, read: true } : notif
        )
      );
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    const result = await showMarkAllReadConfirm();
    if (!result.isConfirmed) return;

    try {
      await apiRequest("/api/notifications/mark-all-read", {
        method: "PUT",
      });
      setNotifications(
        notifications.map((notif) => ({ ...notif, read: true }))
      );
      showUpdateSuccess("تم تحديد جميع الإشعارات كمقروءة");
    } catch (error) {
      console.error("Error marking all as read:", error);
      showError("تعذر تحديث الإشعارات، يرجى المحاولة لاحقاً");
    }
  };

  // Delete notification
  const deleteNotification = async (id) => {
    const result = await showDeleteConfirm("الإشعار");
    if (!result.isConfirmed) return;

    try {
      await apiRequest(`/api/notifications/${id}`, {
        method: "DELETE",
      });
      setNotifications(notifications.filter((notif) => notif._id !== id));
      showDeleteSuccess("الإشعار");
    } catch (error) {
      console.error("Error deleting notification:", error);
      showError("تعذر حذف الإشعار، يرجى المحاولة لاحقاً");
    }
  };

  // Delete all notifications
  const deleteAllNotifications = async () => {
    const result = await showDeleteConfirm("جميع الإشعارات");
    if (!result.isConfirmed) return;

    try {
      await apiRequest("/api/notifications", {
        method: "DELETE",
      });
      setNotifications([]);
      showDeleteSuccess("جميع الإشعارات");
    } catch (error) {
      console.error("Error deleting all notifications:", error);
      showError("تعذر حذف الإشعارات، يرجى المحاولة لاحقاً");
    }
  };

  // Filter notifications
  const filteredNotifications = notifications.filter((notification) => {
    const matchesStatus =
      filter === "all" ||
      (filter === "unread" && !notification.read) ||
      (filter === "read" && notification.read);

    const matchesType =
      typeFilter === "all" || notification.type === typeFilter;

    return matchesStatus && matchesType;
  });

  // Group notifications by date
  const groupByDate = (notifs) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const groups = {
      today: [],
      yesterday: [],
      older: [],
    };

    notifs.forEach((notif) => {
      const notifDate = new Date(notif.createdAt);

      if (notifDate >= today) {
        groups.today.push(notif);
      } else if (notifDate >= yesterday) {
        groups.yesterday.push(notif);
      } else {
        groups.older.push(notif);
      }
    });

    return groups;
  };

  const groupedNotifications = groupByDate(filteredNotifications);

  // Get notification icon based on type
  const getNotificationIcon = (type) => {
    switch (type) {
      case "exam_submission":
        return "📝";
      case "student_registration":
        return "👋";
      case "booking_request":
        return "📅";
      case "performance_alert":
        return "📊";
      case "financial_update":
        return "💰";
      case "upcoming_event":
        return "⏰";
      case "student_feedback":
        return "💬";
      case "technical_alert":
        return "⚠️";
      default:
        return "🔔";
    }
  };

  // Format notification message
  const formatNotificationMessage = (notification) => {
    // Add any custom formatting based on notification type
    return notification.message;
  };

  // Initial fetch
  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <div className="notification-center">
      <div className="notification-header">
        <h2 className="mb-4">
          <FaBell className="me-2" />
          مركز الإشعارات
        </h2>

        <div className="d-flex justify-content-between mb-3">
          <div className="btn-group" role="group">
            <button
              className={`btn btn-sm ${
                filter === "all" ? "btn-primary" : "btn-outline-secondary"
              }`}
              onClick={() => setFilter("all")}
            >
              الكل
            </button>
            <button
              className={`btn btn-sm ${
                filter === "unread" ? "btn-primary" : "btn-outline-secondary"
              }`}
              onClick={() => setFilter("unread")}
            >
              غير المقروءة
            </button>
            <button
              className={`btn btn-sm ${
                filter === "read" ? "btn-primary" : "btn-outline-secondary"
              }`}
              onClick={() => setFilter("read")}
            >
              المقروءة
            </button>
          </div>

          <div className="btn-group" role="group">
            <select
              className="form-select form-select-sm"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">كل الأنواع</option>
              <option value="student_registration">تسجيل طالب جديد</option>
              <option value="exam_submission">تسليم امتحان</option>
              <option value="booking_request">طلب حجز</option>
              <option value="performance_alert">تنبيه أداء</option>
              <option value="course_activity">نشاط الدورة</option>
              <option value="financial_update">تحديث مالي</option>
              <option value="upcoming_event">حدث قادم</option>
              <option value="student_feedback">ملاحظات الطلاب</option>
              <option value="technical_alert">تنبيهات تقنية</option>
            </select>
          </div>

          <div className="btn-group" role="group">
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={markAllAsRead}
              disabled={!notifications.some((n) => !n.read)}
            >
              <FaCheck className="me-1" />
              تعيين الكل كمقروء
            </button>
            <button
              className="btn btn-sm btn-outline-danger"
              onClick={deleteAllNotifications}
              disabled={notifications.length === 0}
            >
              <FaTrash className="me-1" />
              حذف الكل
            </button>
            <button
              className="btn btn-sm btn-outline-primary"
              onClick={fetchNotifications}
              disabled={loading}
            >
              <FaSync className={loading ? "fa-spin" : ""} />
              تحديث
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">جاري التحميل...</span>
          </div>
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center my-5 text-muted">
          <FaBell size={48} className="mb-3" />
          <p>لا توجد إشعارات لعرضها</p>
        </div>
      ) : (
        <div className="notification-list">
          {Object.entries(groupedNotifications).map(
            ([dateGroup, groupNotifications]) => {
              if (groupNotifications.length === 0) return null;

              let groupTitle = "";
              switch (dateGroup) {
                case "today":
                  groupTitle = "اليوم";
                  break;
                case "yesterday":
                  groupTitle = "أمس";
                  break;
                default:
                  groupTitle = "سابقاً";
              }

              return (
                <div key={dateGroup} className="notification-group mb-4">
                  <h6 className="text-muted mb-3 border-bottom pb-2">
                    {groupTitle}
                  </h6>
                  {groupNotifications.map((notification) => (
                    <div
                      key={notification._id}
                      className={`notification-item ${
                        !notification.read ? "unread" : ""
                      } mb-2 p-3 rounded`}
                      onClick={() =>
                        !notification.read && markAsRead(notification._id)
                      }
                    >
                      <div className="d-flex align-items-start">
                        <div className="notification-icon me-3">
                          <span style={{ fontSize: "1.5rem" }}>
                            {getNotificationIcon(notification.type)}
                          </span>
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between align-items-start">
                            <h6 className="mb-1">{notification.title}</h6>
                            <small className="text-muted">
                              {formatDistanceToNow(
                                new Date(notification.createdAt),
                                {
                                  addSuffix: true,
                                  locale: ar,
                                }
                              )}
                            </small>
                          </div>
                          <p className="mb-1">
                            {formatNotificationMessage(notification)}
                          </p>
                          {notification.metadata && (
                            <div className="notification-meta text-muted small mt-1">
                              {notification.metadata.amount && (
                                <span className="me-2">
                                  المبلغ: {notification.metadata.amount}{" "}
                                  {notification.metadata.currency || "EGP"}
                                </span>
                              )}
                              {notification.metadata.percentage && (
                                <span className="me-2">
                                  النسبة: {notification.metadata.percentage}%
                                </span>
                              )}
                              {notification.metadata.count && (
                                <span className="me-2">
                                  العدد: {notification.metadata.count}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="notification-actions ms-2">
                          {!notification.read && (
                            <button
                              className="btn btn-sm btn-outline-primary btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(notification._id);
                              }}
                              title="تعيين كمقروء"
                            >
                              <FaCheck />
                            </button>
                          )}
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification._id);
                            }}
                            title="حذف"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            }
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
