import React, { useState } from 'react';
import { FaUser, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest } from '../utils/api';
import Swal from 'sweetalert2';
import 'animate.css';
import '../custom-theme.css';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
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
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: form
      });
      
      const userData = { ...data.user, token: data.token };
      login(userData);
      
      // Show success message
      Swal.fire({
        title: 'مرحباً بعودتك!',
        text: `أهلاً وسهلاً ${userData.name || 'بك'}`,
        icon: 'success',
        confirmButtonColor: '#28a745',
        confirmButtonText: 'ابدأ الآن',
        timer: 2000,
        timerProgressBar: true,
        customClass: {
          popup: 'animate__animated animate__bounceIn'
        }
      }).then(() => {
        // Redirect based on role
        if (data.user?.role === 'professor' || form.email === 'professor@site.com') {
          navigate('/professor');
        } else {
          navigate('/student');
        }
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
            top: '15%',
            right: '10%',
            width: '300px',
            height: '300px',
            border: '2px solid rgba(255,255,255,0.1)',
            borderRadius: '50%',
            transform: 'rotate(45deg)'
          }}
        />
        
        {/* Medium Circle */}
        <div 
          className="position-absolute animate__animated animate__pulse animate__infinite animate__slower animate__delay-1s"
          style={{
            bottom: '20%',
            left: '5%',
            width: '200px',
            height: '200px',
            border: '2px solid rgba(255,255,255,0.08)',
            borderRadius: '50%'
          }}
        />
        
        {/* Tech Icons Pattern */}
        <div 
          className="position-absolute animate__animated animate__fadeIn animate__slower"
          style={{
            top: '25%',
            left: '15%',
            fontSize: '1.5rem',
            color: 'rgba(255,255,255,0.08)',
            transform: 'rotate(-15deg)'
          }}
        >
          <i className="fas fa-graduation-cap"></i>
        </div>
        
        <div 
          className="position-absolute animate__animated animate__fadeIn animate__slower animate__delay-1s"
          style={{
            bottom: '35%',
            right: '20%',
            fontSize: '1.2rem',
            color: 'rgba(255,255,255,0.06)',
            transform: 'rotate(20deg)'
          }}
        >
          <i className="fas fa-book-open"></i>
        </div>
        
        <div 
          className="position-absolute animate__animated animate__fadeIn animate__slower animate__delay-2s"
          style={{
            top: '60%',
            left: '8%',
            fontSize: '1.3rem',
            color: 'rgba(255,255,255,0.07)',
            transform: 'rotate(-25deg)'
          }}
        >
          <i className="fas fa-user-graduate"></i>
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
                    width: '450px',
                    height: '450px',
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
                  {/* Student with Graduation Cap */}
                  <div className="text-center">
                    <div 
                      className="mx-auto mb-4"
                      style={{
                        width: '140px',
                        height: '140px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 15px 40px rgba(102, 126, 234, 0.4)',
                        position: 'relative'
                      }}
                    >
                      <i className="fas fa-user-graduate" style={{ fontSize: '4rem', color: 'white' }}></i>
                      {/* Graduation cap decoration */}
                      <div 
                        className="position-absolute"
                        style={{
                          top: '-15px',
                          right: '-15px',
                          width: '40px',
                          height: '40px',
                          background: 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 5px 15px rgba(255, 215, 0, 0.4)'
                        }}
                      >
                        <i className="fas fa-star" style={{ fontSize: '1rem', color: 'white' }}></i>
                      </div>
                    </div>
                    
                    {/* Laptop/Device */}
                    <div 
                      className="mx-auto mb-4"
                      style={{
                        width: '280px',
                        height: '160px',
                        background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                        borderRadius: '20px',
                        position: 'relative',
                        boxShadow: '0 15px 40px rgba(79, 172, 254, 0.3)'
                      }}
                    >
                      {/* Screen */}
                      <div 
                        style={{
                          position: 'absolute',
                          top: '15px',
                          left: '20px',
                          right: '20px',
                          bottom: '30px',
                          background: '#2d3748',
                          borderRadius: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexDirection: 'column'
                        }}
                      >
                        <i className="fas fa-code" style={{ fontSize: '2.5rem', color: '#4facfe', marginBottom: '10px' }}></i>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <div style={{ width: '40px', height: '4px', background: '#4facfe', borderRadius: '2px' }}></div>
                          <div style={{ width: '30px', height: '4px', background: '#00f2fe', borderRadius: '2px' }}></div>
                          <div style={{ width: '35px', height: '4px', background: '#4facfe', borderRadius: '2px' }}></div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Floating Elements */}
                    <div className="position-absolute" style={{ top: '30px', right: '30px' }}>
                      <div 
                        className="animate__animated animate__pulse animate__infinite"
                        style={{
                          width: '50px',
                          height: '50px',
                          background: 'rgba(255,255,255,0.2)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backdropFilter: 'blur(10px)'
                        }}
                      >
                        <i className="fas fa-lightbulb" style={{ color: '#ffd700', fontSize: '1.5rem' }}></i>
                      </div>
                    </div>
                    
                    <div className="position-absolute" style={{ bottom: '40px', left: '40px' }}>
                      <div 
                        className="animate__animated animate__pulse animate__infinite animate__delay-1s"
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
                        <i className="fas fa-book-open" style={{ color: '#ff6b6b', fontSize: '1.3rem' }}></i>
                      </div>
                    </div>
                    
                    <div className="position-absolute" style={{ top: '60px', left: '30px' }}>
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
                        <i className="fas fa-certificate" style={{ color: '#4ecdc4', fontSize: '1rem' }}></i>
                      </div>
                    </div>
                    
                    <div className="position-absolute" style={{ bottom: '60px', right: '40px' }}>
                      <div 
                        className="animate__animated animate__pulse animate__infinite animate__delay-3s"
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
                        <i className="fas fa-trophy" style={{ color: '#ff9f43', fontSize: '1.2rem' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Right Side - Login Form */}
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
          <FaUser className="fs-1 text-main mb-2" />
          <h2 className="fw-bold mb-1 text-main">تسجيل الدخول</h2>
          <div className="text-accent">مرحبًا بعودتك إلى منصة الأستاذ</div>
        </div>
        <div className="mb-3">
          <label className="form-label fw-bold">البريد الإلكتروني</label>
          <div className="input-group">
            <span className="input-group-text bg-light"><FaUser /></span>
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
          دخول
        </button>
        <div className="mt-3 text-center">
          ليس لديك حساب؟ <a href="/register" className="text-accent fw-bold">سجل الآن</a>
        </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
