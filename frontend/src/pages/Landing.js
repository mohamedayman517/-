import React from 'react';
import { Link } from 'react-router-dom';
import 'animate.css';

function Landing() {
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
            width: '400px',
            height: '400px',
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
            width: '250px',
            height: '250px',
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
          <i className="fas fa-laptop-code"></i>
        </div>
        
        <div 
          className="position-absolute animate__animated animate__fadeIn animate__slower animate__delay-1s"
          style={{
            bottom: '30%',
            right: '20%',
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
            top: '60%',
            right: '8%',
            fontSize: '1.3rem',
            color: 'rgba(255,255,255,0.07)',
            transform: 'rotate(-25deg)'
          }}
        >
          <i className="fas fa-graduation-cap"></i>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="d-flex align-items-center justify-content-center position-relative" style={{ zIndex: 3, minHeight: '100vh', paddingBottom: '80px' }}>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-12">
              {/* Hero Content */}
              <div className="row align-items-center min-vh-100">
                <div className="col-lg-6 text-center text-lg-start">
                  {/* Animated Badge */}
                  <div className="mb-4 animate__animated animate__fadeInDown">
                    <span 
                      className="badge px-4 py-2 fs-6 fw-normal"
                      style={{
                        background: 'rgba(255,255,255,0.2)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        borderRadius: '50px',
                        color: 'white'
                      }}
                    >
                      منصة التعلم الرقمي الأولى
                    </span>
                  </div>
                  
                  {/* Main Heading */}
                  <h1 
                    className="display-3 fw-bold text-white mb-4 animate__animated animate__fadeInUp animate__delay-1s"
                    style={{ lineHeight: '1.2' }}
                  >
                    تعلم مع الأستاذ الخبير
                  </h1>
                  
                  {/* Subtitle */}
                  <p 
                    className="lead text-white mb-5 animate__animated animate__fadeInUp animate__delay-2s"
                    style={{ opacity: '0.9', fontSize: '1.3rem' }}
                  >
                    اكتشف عالماً جديداً من المعرفة والتعلم التفاعلي مع منصتنا الحديثة
                  </p>
                  
                  {/* CTA Buttons */}
                  <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center justify-content-lg-start animate__animated animate__fadeInUp animate__delay-3s">
                    <Link 
                      to="/login"
                      className="btn btn-light btn-lg px-5 py-3 fw-bold"
                      style={{
                        borderRadius: '50px',
                        boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                        border: 'none',
                        background: 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(10px)'
                      }}
                    >
                      <i className="fas fa-sign-in-alt me-2"></i>
                      تسجيل الدخول
                    </Link>
                    <Link 
                      to="/register"
                      className="btn btn-outline-light btn-lg px-5 py-3 fw-bold"
                      style={{
                        borderRadius: '50px',
                        border: '2px solid rgba(255,255,255,0.3)',
                        background: 'rgba(255,255,255,0.1)',
                        backdropFilter: 'blur(10px)',
                        color: 'white'
                      }}
                    >
                      <i className="fas fa-user-plus me-2"></i>
                      إنشاء حساب جديد
                    </Link>
                  </div>
                </div>
                
                {/* Hero Image with AI Startup Theme */}
                <div className="col-lg-6 text-center animate__animated animate__fadeInRight animate__delay-1s">
                  <div className="position-relative">
                    <div 
                      className="mx-auto"
                      style={{
                        width: '100%',
                        maxWidth: '450px',
                        height: '350px',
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
                      {/* Main Hero Image */}
                      <img 
                        src="/learn.png" 
                        alt="التعلم الإلكتروني"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          borderRadius: '20px',
                          padding: '20px'
                        }}
                        className="animate__animated animate__fadeIn animate__delay-1s"
                      />
                      
                      {/* Floating Tech Elements */}
                      <div className="position-absolute" style={{ top: '15px', right: '15px' }}>
                        <div 
                          className="animate__animated animate__pulse animate__infinite"
                          style={{
                            width: '45px',
                            height: '45px',
                            background: 'rgba(102, 126, 234, 0.9)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backdropFilter: 'blur(10px)',
                            boxShadow: '0 10px 30px rgba(102, 126, 234, 0.4)'
                          }}
                        >
                          <i className="fas fa-robot" style={{ color: 'white', fontSize: '1.3rem' }}></i>
                        </div>
                      </div>
                      
                      <div className="position-absolute" style={{ bottom: '20px', left: '20px' }}>
                        <div 
                          className="animate__animated animate__pulse animate__infinite animate__delay-1s"
                          style={{
                            width: '40px',
                            height: '40px',
                            background: 'rgba(240, 147, 251, 0.9)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backdropFilter: 'blur(10px)',
                            boxShadow: '0 10px 30px rgba(240, 147, 251, 0.4)'
                          }}
                        >
                          <i className="fas fa-brain" style={{ color: 'white', fontSize: '1.1rem' }}></i>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Features Section */}
              <div className="row g-4 mt-5 animate__animated animate__fadeInUp animate__delay-4s">
                <div className="col-md-4">
                  <div 
                    className="card h-100 border-0"
                    style={{
                      background: 'rgba(255,255,255,0.1)',
                      backdropFilter: 'blur(10px)',
                      borderRadius: '20px',
                      border: '1px solid rgba(255,255,255,0.2)'
                    }}
                  >
                    <div className="card-body text-center p-4">
                      <div 
                        className="mx-auto mb-4 d-flex align-items-center justify-content-center"
                        style={{
                          width: '80px',
                          height: '80px',
                          background: 'rgba(255,255,255,0.2)',
                          borderRadius: '50%',
                          backdropFilter: 'blur(10px)'
                        }}
                      >
                        <i className="fas fa-book-open" style={{ fontSize: '2rem', color: 'white' }}></i>
                      </div>
                      <h5 className="card-title text-white fw-bold mb-3">كورسات متنوعة</h5>
                      <p className="card-text text-white" style={{ opacity: '0.8' }}>
                        مجموعة واسعة من الكورسات في مختلف المجالات التقنية والأكاديمية
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-4">
                  <div 
                    className="card h-100 border-0"
                    style={{
                      background: 'rgba(255,255,255,0.1)',
                      backdropFilter: 'blur(10px)',
                      borderRadius: '20px',
                      border: '1px solid rgba(255,255,255,0.2)'
                    }}
                  >
                    <div className="card-body text-center p-4">
                      <div 
                        className="mx-auto mb-4 d-flex align-items-center justify-content-center"
                        style={{
                          width: '80px',
                          height: '80px',
                          background: 'rgba(255,255,255,0.2)',
                          borderRadius: '50%',
                          backdropFilter: 'blur(10px)'
                        }}
                      >
                        <i className="fas fa-users" style={{ fontSize: '2rem', color: 'white' }}></i>
                      </div>
                      <h5 className="card-title text-white fw-bold mb-3">تعلم تفاعلي</h5>
                      <p className="card-text text-white" style={{ opacity: '0.8' }}>
                        بيئة تعلم تفاعلية مع إمكانية التواصل المباشر مع المدربين
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-4">
                  <div 
                    className="card h-100 border-0"
                    style={{
                      background: 'rgba(255,255,255,0.1)',
                      backdropFilter: 'blur(10px)',
                      borderRadius: '20px',
                      border: '1px solid rgba(255,255,255,0.2)'
                    }}
                  >
                    <div className="card-body text-center p-4">
                      <div 
                        className="mx-auto mb-4 d-flex align-items-center justify-content-center"
                        style={{
                          width: '80px',
                          height: '80px',
                          background: 'rgba(255,255,255,0.2)',
                          borderRadius: '50%',
                          backdropFilter: 'blur(10px)'
                        }}
                      >
                        <i className="fas fa-certificate" style={{ fontSize: '2rem', color: 'white' }}></i>
                      </div>
                      <h5 className="card-title text-white fw-bold mb-3">شهادات معتمدة</h5>
                      <p className="card-text text-white" style={{ opacity: '0.8' }}>
                        احصل على شهادات معتمدة بعد إتمام الكورسات بنجاح
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Stats Section */}
              <div className="row text-center mt-5 pt-5 animate__animated animate__fadeInUp animate__delay-5s">
                <div className="col-6 col-md-3">
                  <div className="text-center text-white">
                    <h3 className="fw-bold mb-1" style={{ fontSize: '2.5rem' }}>500+</h3>
                    <p className="mb-0" style={{ opacity: '0.8' }}>طالب نشط</p>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-center text-white">
                    <h3 className="fw-bold mb-1" style={{ fontSize: '2.5rem' }}>50+</h3>
                    <p className="mb-0" style={{ opacity: '0.8' }}>كورس متاح</p>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-center text-white">
                    <h3 className="fw-bold mb-1" style={{ fontSize: '2.5rem' }}>20+</h3>
                    <p className="mb-0" style={{ opacity: '0.8' }}>خبير ومدرب</p>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-center text-white">
                    <h3 className="fw-bold mb-1" style={{ fontSize: '2.5rem' }}>98%</h3>
                    <p className="mb-0" style={{ opacity: '0.8' }}>رضا الطلاب</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Landing;
