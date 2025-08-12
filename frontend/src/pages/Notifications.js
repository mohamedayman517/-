import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useWebSocketContext } from '../contexts/WebSocketContext';
import NotificationCenter from '../components/teacher/NotificationCenter';
import 'animate.css';
import '../custom-theme.css';

// Get icon based on notification type
const getNotificationIcon = (type) => {
  switch (type) {
    case 'exam_submission':
      return 'fa-file-alt';
    case 'booking_request':
      return 'fa-calendar-check';
    case 'system_alert':
      return 'fa-exclamation-triangle';
    case 'student_registration':
      return 'fa-user-plus';
    default:
      return 'fa-bell';
  }
};

export default function Notifications() {
  const { user } = useAuth();
  const { notifications = [], markAllAsRead } = useWebSocketContext();
  
  // Mark all notifications as read when component mounts
  useEffect(() => {
    if (notifications.some(n => !n.read) && markAllAsRead) {
      markAllAsRead();
    }
  }, [markAllAsRead, notifications]);
  
  // If user is a professor, show the advanced NotificationCenter
  if (user && user.role === 'professor') {
    return (
      <div className="min-vh-100 py-4 animate__animated animate__fadeIn">
        <div className="container">
          <NotificationCenter />
        </div>
      </div>
    );
  }
  
  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('ar-EG', options);
  };
  
  // For students, show a simplified notification view
  return (
    <div
      className="min-vh-100 d-flex flex-column align-items-center position-relative animate__animated animate__fadeIn"
      style={{
        background: `
          linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%),
          radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%)
        `
      }}
    >
      <div className="overlay position-absolute top-0 start-0 w-100 h-100" style={{background: 'rgba(30, 41, 59, 0.7)', zIndex: 1}} />
      <div className="container position-relative py-5" style={{zIndex: 2}}>
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card shadow-lg border-0 rounded-3 overflow-hidden">
              <div className="card-header bg-primary text-white py-3">
                <h2 className="h4 mb-0 text-center">
                  <i className="fas fa-bell me-2"></i> الإشعارات
                </h2>
              </div>
              <div className="card-body p-0">
                {notifications.length === 0 ? (
                  <div className="text-center py-5">
                    <div className="text-muted mb-3">
                      <i className="fas fa-bell-slash fa-3x opacity-25"></i>
                    </div>
                    <h5 className="text-muted">لا توجد إشعارات حالياً</h5>
                  </div>
                ) : (
                  <div className="list-group list-group-flush">
                    {notifications.map(note => (
                      <div 
                        key={note._id} 
                        className={`list-group-item list-group-item-action border-0 py-3 ${!note.read ? 'bg-light' : ''}`}
                      >
                        <div className="d-flex align-items-start">
                          <div className="me-3 text-primary">
                            <i className={`fas ${getNotificationIcon(note.type)} fa-lg`}></i>
                          </div>
                          <div className="flex-grow-1">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <h6 className="mb-0 fw-bold">{note.title}</h6>
                              {!note.read && (
                                <span className="badge bg-primary rounded-pill">جديد</span>
                              )}
                            </div>
                            <p className="mb-1 text-muted">{note.message}</p>
                            <small className="text-muted">
                              <i className="far fa-clock me-1"></i> {formatDate(note.createdAt)}
                            </small>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
