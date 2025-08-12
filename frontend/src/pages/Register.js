import React, { useState } from 'react';
import { FaUserPlus, FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest } from '../utils/api';
import Swal from 'sweetalert2';
import 'animate.css';
import '../custom-theme.css';

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const toggleShow = () => setShowPassword(v => !v);
  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: { ...form, role: 'student' }
      });
      
      login(data.user || { email: form.email, name: form.name });
      
      // Show success message
      Swal.fire({
        title: 'مرحباً بك!',
        text: `تم إنشاء حسابك بنجاح يا ${form.name}`,
        icon: 'success',
        confirmButtonColor: '#28a745',
        confirmButtonText: 'ابدأ التعلم',
        timer: 3000,
        timerProgressBar: true,
        customClass: {
          popup: 'animate__animated animate__bounceIn'
        }
      }).then(() => {
        navigate('/student');
      });
    } catch (err) {
      Swal.fire({
        title: 'خطأ في الاتصال',
        text: 'حدث خطأ في الاتصال بالخادم، يرجى المحاولة لاحقاً',
        icon: 'error',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'حسناً',
        customClass: {
          popup: 'animate__animated animate__shakeX'
        }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 position-relative overflow-hidden">
      {/* Modern Gradient Background with Pattern */}
      <div 
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{
          background: `
            linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%),
            radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(255,255,255,0.05) 0%, transparent 50%)
          `,
          zIndex: 1
        }}
      />
      
      {/* Geometric Shapes Background */}
      <div className="position-absolute top-0 start-0 w-100 h-100" style={{ zIndex: 1 }}>
        {/* Large Circle */}
        <div 
          className="position-absolute animate__animated animate__pulse animate__infinite animate__slower"
          style={{
            top: '10%',
            left: '8%',
            width: '250px',
            height: '250px',
            border: '2px solid rgba(255,255,255,0.1)',
            borderRadius: '50%',
            transform: 'rotate(45deg)'
          }}
        />
        
        {/* Medium Circle */}
        <div 
          className="position-absolute animate__animated animate__pulse animate__infinite animate__slower animate__delay-1s"
          style={{
            bottom: '15%',
            right: '10%',
            width: '180px',
            height: '180px',
            border: '2px solid rgba(255,255,255,0.08)',
            borderRadius: '50%'
          }}
        />
        
        {/* Tech Icons Pattern */}
        <div 
          className="position-absolute animate__animated animate__fadeIn animate__slower"
          style={{
            top: '20%',
            right: '15%',
            fontSize: '1.5rem',
            color: 'rgba(255,255,255,0.08)',
            transform: 'rotate(-15deg)'
          }}
        >
          <i className="fas fa-user-plus"></i>
        </div>
        
        <div 
          className="position-absolute animate__animated animate__fadeIn animate__slower animate__delay-1s"
          style={{
            bottom: '30%',
            left: '12%',
            fontSize: '1.2rem',
            color: 'rgba(255,255,255,0.06)',
            transform: 'rotate(20deg)'
          }}
        >
          <i className="fas fa-graduation-cap"></i>
        </div>
        
        <div 
          className="position-absolute animate__animated animate__fadeIn animate__slower animate__delay-2s"
          style={{
            top: '50%',
            left: '5%',
            fontSize: '1.3rem',
            color: 'rgba(255,255,255,0.07)',
            transform: 'rotate(-25deg)'
          }}
        >
          <i className="fas fa-book-reader"></i>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="d-flex align-items-center justify-content-center min-vh-100 position-relative" style={{ zIndex: 3 }}>
        <div className="container">
          <div className="row align-items-center">
            {/* Left Side - Illustration */}
            <div className="col-lg-6 text-center mb-5 mb-lg-0 animate__animated animate__fadeInLeft">
              <div className="position-relative">
                {/* Main Illustration Container */}
                <div 
                  className="mx-auto"
                  style={{
                    width: '420px',
                    height: '420px',
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '30px',
                    backdropFilter: 'blur(15px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.1)'
                  }}
                >
                  {/* New Student Illustration */}
                  <div className="text-center">
                    <div 
                      className="mx-auto mb-4"
                      style={{
                        width: '130px',
                        height: '130px',
                        background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 15px 40px rgba(255, 154, 158, 0.4)',
                        position: 'relative'
                      }}
                    >
                      <i className="fas fa-user-plus" style={{ fontSize: '3.5rem', color: 'white' }}></i>
                      {/* Welcome badge */}
                      <div 
                        className="position-absolute"
                        style={{
                          top: '-10px',
                          right: '-10px',
                          width: '35px',
                          height: '35px',
                          background: 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 5px 15px rgba(132, 250, 176, 0.4)'
                        }}
                      >
                        <i className="fas fa-check" style={{ fontSize: '0.9rem', color: 'white' }}></i>
                      </div>
                    </div>
                    
                    {/* Registration Form Illustration */}
                    <div 
                      className="mx-auto mb-4"
                      style={{
                        width: '260px',
                        height: '150px',
                        background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
                        borderRadius: '20px',
                        position: 'relative',
                        boxShadow: '0 15px 40px rgba(168, 237, 234, 0.3)'
                      }}
                    >
                      {/* Form Fields */}
                      <div 
                        style={{
                          position: 'absolute',
                          top: '20px',
                          left: '20px',
                          right: '20px',
                          bottom: '20px',
                          background: 'rgba(255,255,255,0.9)',
                          borderRadius: '12px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                          <i className="fas fa-user" style={{ fontSize: '1rem', color: '#ff9a9e' }}></i>
                          <div style={{ width: '80px', height: '6px', background: '#f0f0f0', borderRadius: '3px' }}></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                          <i className="fas fa-envelope" style={{ fontSize: '1rem', color: '#a8edea' }}></i>
                          <div style={{ width: '100px', height: '6px', background: '#f0f0f0', borderRadius: '3px' }}></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <i className="fas fa-lock" style={{ fontSize: '1rem', color: '#fed6e3' }}></i>
                          <div style={{ width: '70px', height: '6px', background: '#f0f0f0', borderRadius: '3px' }}></div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Floating Elements */}
                    <div className="position-absolute" style={{ top: '25px', right: '25px' }}>
                      <div 
                        className="animate__animated animate__pulse animate__infinite"
                        style={{
                          width: '45px',
                          height: '45px',
                          background: 'rgba(255,255,255,0.2)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backdropFilter: 'blur(10px)'
                        }}
                      >
                        <i className="fas fa-rocket" style={{ color: '#ff9f43', fontSize: '1.2rem' }}></i>
                      </div>
                    </div>
                    
                    <div className="position-absolute" style={{ bottom: '35px', left: '35px' }}>
                      <div 
                        className="animate__animated animate__pulse animate__infinite animate__delay-1s"
                        style={{
                          width: '40px',
                          height: '40px',
                          background: 'rgba(255,255,255,0.2)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backdropFilter: 'blur(10px)'
                        }}
                      >
                        <i className="fas fa-graduation-cap" style={{ color: '#667eea', fontSize: '1.1rem' }}></i>
                      </div>
                    </div>
                    
                    <div className="position-absolute" style={{ top: '55px', left: '25px' }}>
                      <div 
                        className="animate__animated animate__pulse animate__infinite animate__delay-2s"
                        style={{
                          width: '35px',
                          height: '35px',
                          background: 'rgba(255,255,255,0.2)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backdropFilter: 'blur(10px)'
                        }}
                      >
                        <i className="fas fa-heart" style={{ color: '#ff6b6b', fontSize: '1rem' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Right Side - Register Form */}
            <div className="col-lg-6 animate__animated animate__fadeInRight">
              <form 
                className="card shadow-lg p-5 rounded-4"
                style={{ 
                  maxWidth: '450px', 
                  width: '100%', 
                  margin: '0 auto',
                  background: 'rgba(255,255,255,0.95)', 
                  backdropFilter: 'blur(15px)', 
                  border: '1px solid rgba(255,255,255,0.2)',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.1)'
                }}
                onSubmit={handleSubmit}
              >
        <div className="text-center mb-4">
          <FaUserPlus className="fs-1 text-main mb-2" />
          <h2 className="fw-bold mb-1 text-main">إنشاء حساب جديد</h2>
          <div className="text-accent">سجل كطالب جديد في منصة الأستاذ</div>
        </div>
        <div className="mb-3">
          <label className="form-label fw-bold">الاسم بالكامل</label>
          <div className="input-group">
            <span className="input-group-text bg-light"><FaUserPlus /></span>
            <input
              type="text"
              className="form-control"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="اسمك الثلاثي"
            />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label fw-bold">البريد الإلكتروني</label>
          <div className="input-group">
            <span className="input-group-text bg-light"><FaEnvelope /></span>
            <input
              type="email"
              className="form-control"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="example@email.com"
            />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label fw-bold">كلمة المرور</label>
          <div className="input-group">
            <span className="input-group-text bg-light"><FaLock /></span>
            <input
              type={showPassword ? 'text' : 'password'}
              className="form-control"
              name="password"
              required
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
            <span className="input-group-text bg-light" style={{ cursor: 'pointer' }} onClick={toggleShow}>
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
        </div>
        <button className="btn btn-main w-100 fw-bold py-2 mt-2 shadow-strong" type="submit">
          تسجيل
        </button>
        <div className="mt-3 text-center">
          لديك حساب بالفعل؟ <a href="/login" className="text-accent fw-bold">سجّل دخول</a>
        </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
