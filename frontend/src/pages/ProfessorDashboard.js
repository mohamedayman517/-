import React, { useEffect, useState } from 'react';
import { FaBook, FaClipboardCheck, FaUsers, FaBell } from 'react-icons/fa';
import { apiRequest } from '../utils/api';
import Swal from 'sweetalert2';
import 'animate.css';
import '../custom-theme.css';

export default function ProfessorDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/api/professor/dashboard');
        setDashboard(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  if (loading) return <div className="text-center py-5 fw-bold text-white">جاري تحميل بيانات اللوحة...</div>;
  if (error) return <div className="alert alert-danger text-center my-5">{error}</div>;

  return (
    <div className="min-vh-100 position-relative overflow-hidden">
      {/* Modern Gradient Background */}
      <div 
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{
          background: `
            linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%),
            radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%)
          `,
          zIndex: 1
        }}
      />
      
      {/* Geometric Shapes */}
      <div className="position-absolute top-0 start-0 w-100 h-100" style={{ zIndex: 1 }}>
        <div 
          className="position-absolute animate__animated animate__pulse animate__infinite animate__slower"
          style={{
            top: '12%',
            left: '8%',
            width: '220px',
            height: '220px',
            border: '2px solid rgba(255,255,255,0.1)',
            borderRadius: '50%'
          }}
        />
        <div 
          className="position-absolute animate__animated animate__fadeIn animate__slower"
          style={{
            bottom: '15%',
            right: '10%',
            fontSize: '1.5rem',
            color: 'rgba(255,255,255,0.08)',
            transform: 'rotate(15deg)'
          }}
        >
          <i className="fas fa-chalkboard-teacher"></i>
        </div>
      </div>
      
      <div className="d-flex flex-column align-items-center min-vh-100 position-relative animate__animated animate__fadeIn" style={{ zIndex: 2 }}>
      <div className="container position-relative" style={{zIndex: 2}}>
        <h2 className="text-white text-center mb-4 animate__animated animate__fadeInDown">لوحة الأستاذ</h2>
        {dashboard && (
          <div className="row justify-content-center">
            <div className="col-md-3 mb-4">
              <div className="card text-center shadow h-100 animate__animated animate__fadeInUp">
                <div className="card-body">
                  <i className="fa fa-book fa-2x text-primary mb-2"></i>
                  <h5 className="fw-bold">{dashboard.coursesCount || 0} كورسات</h5>
                  <span className="text-muted">الكورسات المضافة</span>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card text-center shadow h-100 animate__animated animate__fadeInUp">
                <div className="card-body">
                  <i className="fa fa-users fa-2x text-success mb-2"></i>
                  <h5 className="fw-bold">{dashboard.studentsCount || 0} طالب</h5>
                  <span className="text-muted">عدد الطلاب</span>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card text-center shadow h-100 animate__animated animate__fadeInUp">
                <div className="card-body">
                  <i className="fa fa-calendar-check fa-2x text-info mb-2"></i>
                  <h5 className="fw-bold">{dashboard.bookingsCount || 0} حجوزات</h5>
                  <span className="text-muted">الحجوزات</span>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card text-center shadow h-100 animate__animated animate__fadeInUp">
                <div className="card-body">
                  <i className="fa fa-file-alt fa-2x text-warning mb-2"></i>
                  <h5 className="fw-bold">{dashboard.examsCount || 0} امتحانات</h5>
                  <span className="text-muted">الامتحانات</span>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card text-center shadow h-100 animate__animated animate__fadeInUp">
                <div className="card-body">
                  <i className="fa fa-bell fa-2x text-danger mb-2"></i>
                  <h5 className="fw-bold">{dashboard.notificationsCount || 0} إشعارات</h5>
                  <span className="text-muted">الإشعارات</span>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card text-center shadow h-100 animate__animated animate__fadeInUp">
                <div className="card-body">
                  <i className="fa fa-star fa-2x text-secondary mb-2"></i>
                  <h5 className="fw-bold">{dashboard.evaluationsCount || 0} تقييمات</h5>
                  <span className="text-muted">التقييمات</span>
                </div>
              </div>
            </div>
          </div>
        )}
        {dashboard && dashboard.coursesCount === 0 && dashboard.studentsCount === 0 && dashboard.bookingsCount === 0 && dashboard.examsCount === 0 && dashboard.notificationsCount === 0 && dashboard.evaluationsCount === 0 && (
          <div className="alert alert-warning text-center my-5 animate__animated animate__fadeInUp">لا توجد بيانات متاحة حالياً.</div>
        )}
      </div>
      </div>
    </div>
  );
}
