import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaHome, FaUserGraduate, FaChalkboardTeacher, FaBookOpen, FaClipboardCheck, FaClipboardList, FaBell, FaCheckCircle, FaSignInAlt, FaUserPlus, FaUserCircle, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import Swal from 'sweetalert2';
import 'animate.css';
import '../custom-theme.css';

const allNavLinks = [
  { to: '/', label: 'الرئيسية', icon: <FaHome />, roles: ['guest'] },
  { to: '/student', label: 'الطالب', icon: <FaUserGraduate />, roles: ['student'] },
  { to: '/professor', label: 'الأستاذ', icon: <FaChalkboardTeacher />, roles: ['professor'] },
  { to: '/courses', label: 'الكورسات', icon: <FaBookOpen /> },
  { to: '/bookings', label: 'الحجوزات', icon: <FaClipboardCheck /> },
  { to: '/exams', label: 'الامتحانات', icon: <FaClipboardList /> },
  { to: '/notifications', label: 'الإشعارات', icon: <FaBell /> },
  { to: '/evaluations', label: 'التقييمات', icon: <FaCheckCircle /> },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Filter nav links based on user role
  const navLinks = allNavLinks.filter(link => {
    if (!link.roles) return true; // Show links without role restrictions to everyone
    if (!user) return link.roles.includes('guest'); // Show guest-allowed links to non-logged users
    return link.roles.includes(user.role); // Show only if user's role matches
  });

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'تسجيل الخروج',
      text: 'هل أنت متأكد من تسجيل الخروج؟',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، اخرج',
      cancelButtonText: 'إلغاء',
      customClass: {
        popup: 'animate__animated animate__zoomIn'
      }
    });

    if (result.isConfirmed) {
      logout();
      navigate('/');
      Swal.fire({
        title: 'تم تسجيل الخروج',
        text: 'نراك قريباً!',
        icon: 'success',
        confirmButtonColor: '#28a745',
        confirmButtonText: 'مع السلامة',
        timer: 2000,
        timerProgressBar: true,
        customClass: {
          popup: 'animate__animated animate__fadeOut'
        }
      });
    }
  };

  // Show login/register if not logged in, show logout/avatar if logged in
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-main-gradient shadow-strong py-2" style={{ position: 'sticky', top: 0, zIndex: 100 }}>
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold fs-4" to="/">
          <FaBookOpen className="me-2" /> منصة الأستاذ
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0 gap-lg-2">
            {navLinks.map(link => (
              <li className="nav-item" key={link.to}>
                <Link className={`nav-link d-flex align-items-center gap-2${location.pathname === link.to ? ' active fw-bold text-accent' : ''}`} to={link.to}>
                  {link.icon} {link.label}
                </Link>
              </li>
            ))}
            {!user && (
              <>
                <li className="nav-item">
                  <Link className={`nav-link d-flex align-items-center gap-2${location.pathname === '/login' ? ' active fw-bold text-accent' : ''}`} to="/login">
                    <FaSignInAlt /> دخول
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link d-flex align-items-center gap-2${location.pathname === '/register' ? ' active fw-bold text-accent' : ''}`} to="/register">
                    <FaUserPlus /> تسجيل
                  </Link>
                </li>
              </>
            )}
            {user && (
              <li className="nav-item d-flex align-items-center">
                <span className="nav-link fw-bold me-2">
                  {user.role === 'professor' ? (user.name || 'أستاذ') : (user.name || 'طالب')}
                </span>
                <button 
                  className="btn btn-link nav-link p-2" 
                  onClick={handleLogout}
                  title="تسجيل الخروج"
                >
                  <FaSignOutAlt className="text-danger" />
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
