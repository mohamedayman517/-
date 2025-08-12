import React, { useEffect, useState } from "react";
import { FaCalendarCheck } from "react-icons/fa";
import { useAuth } from "../contexts/AuthContext";
import { apiRequest } from "../utils/api";
import Swal from "sweetalert2";
import "animate.css";
import "../custom-theme.css";

export default function Bookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [bookingData, setBookingData] = useState({
    message: "",
    preferredTime: "",
  });

  // Handle course booking button click
  const handleBookCourse = (course) => {
    setSelectedCourse(course);
    setShowBookingForm(true);
    setBookingData({ message: "", preferredTime: "" });
  };

  // Handle booking form submission
  const handleSubmitBooking = async (e) => {
    e.preventDefault();

    if (!selectedCourse || !user?.token) {
      await Swal.fire({
        title: "خطأ!",
        text: "حدث خطأ في البيانات، يرجى المحاولة مرة أخرى",
        icon: "error",
        confirmButtonText: "حسناً",
        showClass: { popup: "animate__animated animate__fadeInDown" },
        hideClass: { popup: "animate__animated animate__fadeOutUp" },
      });
      return;
    }

    try {
      // Prepare the complete booking data
      const requestData = {
        courseId: selectedCourse._id,  // Changed to match backend field name
        studentId: user._id,           // Changed to match backend field name
        message: bookingData.message || "",
        preferredTime: bookingData.preferredTime || "",
        status: "pending"              // Default status
        // Removed bookingDate as it's not in the backend model
      };
      
      console.log('Sending booking request:', requestData);
      
      const response = await apiRequest("/api/bookings", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${user.token}`  // Ensure token is sent
        },
        body: requestData,
      });
      
      console.log('Booking response:', response);

      // Show success message
      await Swal.fire({
        title: "تم الحجز بنجاح!",
        text: "سيتم مراجعة طلبك وإخطارك بالنتيجة قريباً",
        icon: "success",
        confirmButtonText: "حسناً",
        showClass: { popup: "animate__animated animate__fadeInDown" },
        hideClass: { popup: "animate__animated animate__fadeOutUp" },
      });

      // Refresh bookings list
      fetchData();
      setShowBookingForm(false);
    } catch (err) {
      console.error("Booking error:", err);
      console.error('Booking error details:', {
        status: err.status,
        message: err.message,
        data: err.data,
        url: err.url,
        method: err.method
      });

      let errorMessage = "تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً";
      
      if (err.status === 400) {
        errorMessage = "بيانات غير صالحة. يرجى التحقق من المدخلات والمحاولة مرة أخرى.\n\n";
        
        if (err.data) {
          // Handle different types of validation errors
          if (err.data.errors) {
            // Handle Mongoose validation errors
            errorMessage += Object.entries(err.data.errors)
              .map(([field, { message }]) => `- ${field}: ${message}`)
              .join('\n');
          } else if (err.data.message) {
            // Handle custom error messages
            errorMessage += err.data.message;
          } else if (typeof err.data === 'string') {
            // Handle string error messages
            errorMessage += err.data;
          } else if (Array.isArray(err.data)) {
            // Handle array of errors
            errorMessage += err.data.join('\n');
          } else if (typeof err.data === 'object') {
            // Handle object with error details
            errorMessage += JSON.stringify(err.data, null, 2);
          }
        }
      } else if (err.status === 401) {
        errorMessage = "يجب تسجيل الدخول أولاً";
      } else if (err.status === 403) {
        errorMessage = "غير مصرح لك بهذا الإجراء";
      } else if (err.status === 404) {
        errorMessage = "البيانات المطلوبة غير متوفرة";
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      await Swal.fire({
        title: "خطأ!",
        text: errorMessage,
        icon: "error",
        confirmButtonText: "حسناً",
        showClass: { popup: "animate__animated animate__shakeX" },
      });
    }
  };

  // Handle booking approval/rejection (for professors)
  const handleBookingAction = async (bookingId, action) => {
    const actionText = action === "approve" ? "موافقة على" : "رفض";
    const result = await Swal.fire({
      title: `${actionText} الطلب`,
      text: `هل أنت متأكد من ${actionText} طلب الحجز هذا؟`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "نعم، متأكد",
      cancelButtonText: "إلغاء",
      showClass: { popup: "animate__animated animate__fadeInDown" },
      hideClass: { popup: "animate__animated animate__fadeOutUp" },
    });

    if (!result.isConfirmed) return;

    try {
      await apiRequest(`/api/bookings/${bookingId}`, {
        method: "PUT",
        body: {
          status: action === "approve" ? "approved" : "rejected",
        },
      });

      await Swal.fire({
        title: "تم التحديث!",
        text: `تم ${actionText} الطلب بنجاح`,
        icon: "success",
        confirmButtonText: "ممتاز",
        showClass: { popup: "animate__animated animate__fadeInDown" },
        hideClass: { popup: "animate__animated animate__fadeOutUp" },
      });

      // Refresh bookings list
      fetchData();
    } catch (err) {
      console.error("Error updating booking:", err);
      await Swal.fire({
        title: "خطأ في الاتصال!",
        text: "تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً",
        icon: "error",
        confirmButtonText: "حسناً",
        showClass: { popup: "animate__animated animate__fadeInDown" },
        hideClass: { popup: "animate__animated animate__fadeOutUp" },
      });
    }
  };

  // Wrap fetchData in useCallback to prevent unnecessary re-renders
  const fetchData = React.useCallback(async () => {
    if (!user || !user.token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Fetch bookings based on user role
      const bookingsEndpoint =
        user.role === "professor" ? "/api/bookings" : "/api/bookings/my";
      const bookingsData = await apiRequest(bookingsEndpoint);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);

      // Fetch courses for students
      if (user.role === "student") {
        const coursesData = await apiRequest("/api/courses");
        setCourses(Array.isArray(coursesData) ? coursesData : []);
      }
    } catch (err) {
      setError(err.message || "حدث خطأ في تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading)
    return (
      <div className="text-center py-5 fw-bold text-white">
        جاري تحميل الحجوزات...
      </div>
    );
  if (error)
    return <div className="alert alert-danger text-center my-5">{error}</div>;

  return (
    <div
      className="min-vh-100 d-flex flex-column align-items-center position-relative animate__animated animate__fadeIn"
      style={{
        background: `
          linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%),
          radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%)
        `,
      }}
    >
      <div
        className="overlay position-absolute top-0 start-0 w-100 h-100"
        style={{ background: "rgba(30, 41, 59, 0.7)", zIndex: 1 }}
      />

      {/* Decorative background elements can be added here if needed */}
      <div className="position-absolute" style={{ top: "15%", left: "3%", zIndex: 1, opacity: "0.06" }}>
        {/* Decorative element removed */}
      </div>
      <div className="container position-relative" style={{ zIndex: 2 }}>
        <h2 className="text-white text-center mb-4 animate__animated animate__fadeInDown">
          الحجوزات
        </h2>

        {/* Student View: Show Available Courses */}
        {user && user.role === "student" && (
          <>
            <h3 className="text-white mb-4">الكورسات المتاحة</h3>
            {courses.length === 0 ? (
              <div className="alert alert-info text-center my-3">
                لا توجد كورسات متاحة حالياً
              </div>
            ) : (
              <div className="row mb-5">
                {courses.map((course) => (
                  <div key={course._id} className="col-md-4 mb-4">
                    <div
                      className="card border-0 shadow-lg h-100 animate__animated animate__zoomIn"
                      style={{
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        borderRadius: "20px",
                      }}
                    >
                      <div className="card-body p-4 text-white">
                        <h5 className="card-title fw-bold mb-3">
                          <i className="fas fa-book me-2"></i>
                          {course.title}
                        </h5>
                        <p
                          className="card-text mb-3"
                          style={{ fontSize: "0.9rem", opacity: 0.9 }}
                        >
                          {course.description || "وصف الكورس"}
                        </p>
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="badge bg-light text-dark px-3 py-2">
                            <i className="fas fa-signal me-1"></i>
                            {course.level || "متوسط"}
                          </span>
                          <button
                            className="btn btn-light btn-sm px-3 py-2 fw-bold"
                            onClick={() => handleBookCourse(course)}
                            style={{ borderRadius: "15px" }}
                          >
                            <i className="fas fa-calendar-plus me-1"></i>
                            احجز الآن
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <h3 className="text-white mb-4">حجوزاتك</h3>
          </>
        )}

        {/* Professor View: Show Received Bookings */}
        {user && user.role === "professor" && (
          <h3 className="text-white mb-4">طلبات الحجز الواردة</h3>
        )}

        {/* Bookings List */}
        {bookings.length === 0 ? (
          <div
            className="card border-0 shadow-lg my-5 animate__animated animate__fadeInUp"
            style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            }}
          >
            <div className="card-body text-center py-5">
              <div className="mb-4">
                <i
                  className="fas fa-calendar-times"
                  style={{ fontSize: "4rem", color: "rgba(255,255,255,0.8)" }}
                ></i>
              </div>
              <h4 className="text-white mb-3 fw-bold">
                {user && user.role === "student"
                  ? "لا توجد حجوزات حالياً"
                  : "لا توجد طلبات حجز جديدة"}
              </h4>
              <p className="text-white-50 mb-0">
                {user && user.role === "student"
                  ? "احجز كورساً من القائمة أعلاه"
                  : "سيتم عرض طلبات الحجز هنا عند وصولها"}
              </p>
            </div>
          </div>
        ) : (
          <div className="row justify-content-center">
            {bookings.map((booking) => (
              <div key={booking._id || booking.id} className="col-md-6 mb-4">
                <div
                  className="card border-0 shadow-lg h-100 animate__animated animate__zoomIn"
                  style={{
                    background:
                      "linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)",
                    borderRadius: "15px",
                  }}
                >
                  <div className="card-body p-4 text-white">
                    <div className="d-flex align-items-center mb-3">
                      <div
                        className="bg-white rounded-circle p-3 me-3"
                        style={{
                          width: "60px",
                          height: "60px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <i
                          className="fas fa-calendar-check text-primary"
                          style={{ fontSize: "1.5rem" }}
                        ></i>
                      </div>
                      <div className="flex-grow-1">
                        <h5 className="mb-1 fw-bold">
                          {booking.courseId?.title ||
                            booking.course ||
                            "كورس غير محدد"}
                        </h5>
                        <p
                          className="mb-0"
                          style={{ fontSize: "0.9rem", opacity: 0.9 }}
                        >
                          {user && user.role === "professor" ? (
                            <>
                              <i className="fas fa-user me-1"></i>
                              {booking.studentId?.name || "طالب"}
                            </>
                          ) : (
                            <>
                              <i className="fas fa-clock me-1"></i>
                              {new Date(booking.createdAt).toLocaleDateString(
                                "ar-EG"
                              )}
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    {booking.message && (
                      <div
                        className="mb-3 p-3"
                        style={{
                          background: "rgba(255,255,255,0.1)",
                          borderRadius: "10px",
                        }}
                      >
                        <small
                          className="d-block mb-1"
                          style={{ opacity: 0.8 }}
                        >
                          رسالة الطالب:
                        </small>
                        <p className="mb-0" style={{ fontSize: "0.9rem" }}>
                          {booking.message}
                        </p>
                      </div>
                    )}

                    {booking.preferredTime && (
                      <div className="mb-3">
                        <small style={{ opacity: 0.8 }}>الوقت المفضل:</small>
                        <p className="mb-0 fw-bold">{booking.preferredTime}</p>
                      </div>
                    )}

                    <div className="d-flex justify-content-between align-items-center">
                      <span
                        className={`badge px-3 py-2 ${
                          booking.status === "approved"
                            ? "bg-success"
                            : booking.status === "rejected"
                            ? "bg-danger"
                            : "bg-warning text-dark"
                        }`}
                      >
                        {booking.status === "approved"
                          ? "موافق عليه"
                          : booking.status === "rejected"
                          ? "مرفوض"
                          : "في الانتظار"}
                      </span>

                      {user &&
                        user.role === "professor" &&
                        booking.status === "pending" && (
                          <div>
                            <button
                              className="btn btn-success btn-sm me-2 px-3"
                              style={{ borderRadius: "10px" }}
                              onClick={() =>
                                handleBookingAction(booking._id, "approve")
                              }
                            >
                              <i className="fas fa-check me-1"></i>موافقة
                            </button>
                            <button
                              className="btn btn-danger btn-sm px-3"
                              style={{ borderRadius: "10px" }}
                              onClick={() =>
                                handleBookingAction(booking._id, "reject")
                              }
                            >
                              <i className="fas fa-times me-1"></i>رفض
                            </button>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Booking Form Modal */}
        {showBookingForm && selectedCourse && (
          <div
            className="modal booking-modal d-block animate__animated animate__fadeIn"
            style={{
              backgroundColor: "rgba(0,0,0,0.7)",
              zIndex: 9999,
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              overflow: "auto",
            }}
          >
            <div
              className="modal-dialog modal-dialog-centered modal-lg"
              style={{
                margin: "auto",
                display: "flex",
                alignItems: "center",
                minHeight: "100vh",
              }}
            >
              <div
                className="modal-content animate__animated animate__zoomIn"
                style={{
                  borderRadius: "25px",
                  border: "none",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
                  overflow: "visible",
                  maxHeight: "90vh",
                  display: "flex",
                  flexDirection: "column",
                  minHeight: "auto"
                }}
              >
                <div
                  className="modal-header p-4"
                  style={{
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    borderTopLeftRadius: "24px",
                    borderTopRightRadius: "24px",
                  }}
                >
                  <div className="d-flex align-items-center">
                    <div
                      className="bg-white rounded-circle p-3 me-3"
                      style={{
                        width: "60px",
                        height: "60px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <i
                        className="fas fa-calendar-check"
                        style={{
                          fontSize: "1.5rem",
                          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      ></i>
                    </div>
                    <div>
                      <h4 className="modal-title text-white fw-bold mb-1">
                        حجز الكورس
                      </h4>
                      <p className="text-white-50 mb-0" style={{ fontSize: "0.9rem" }}>
                        أكمل بيانات الحجز للانضمام للكورس
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-close position-absolute"
                    style={{
                      top: "20px",
                      right: "20px",
                      filter: "brightness(0) invert(1)",
                      opacity: 0.8,
                      fontSize: "1.1rem",
                    }}
                    onClick={() => {
                      setShowBookingForm(false);
                      setSelectedCourse(null);
                    }}
                  ></button>
                </div>
                <form onSubmit={handleSubmitBooking}>
                  <div
                    className="modal-body p-4"
                    style={{
                      overflowY: "auto",
                      flex: "1",
                      background: "#fff",
                      padding: "2rem"
                    }}
                  >
                    {/* Course Info Card */}
                    <div
                      className="card border-0 mb-4 shadow-sm"
                      style={{
                        background: "linear-gradient(135deg, #f8f9ff 0%, #e8f2ff 100%)",
                        borderRadius: "15px",
                        border: "1px solid rgba(0,0,0,0.05)",
                        transition: "transform 0.2s ease, box-shadow 0.2s ease"
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = "0 8px 15px rgba(0,0,0,0.1)";
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "0 2px 10px rgba(0,0,0,0.05)";
                      }}
                    >
                      <div className="card-body p-4">
                        <h6 className="text-primary fw-bold mb-3">
                          <i className="fas fa-info-circle me-2"></i>
                          معلومات الكورس
                        </h6>
                        <p className="mb-2">
                          <strong>العنوان:</strong> {selectedCourse.title}
                        </p>
                        {selectedCourse.description && (
                          <p className="mb-2">
                            <strong>الوصف:</strong> {selectedCourse.description}
                          </p>
                        )}
                        <p className="mb-0">
                          <strong>المستوى:</strong>
                          <span className="badge bg-primary ms-2">
                            {selectedCourse.level || "متوسط"}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Message Field */}
                    <div className="mb-4">
                      <label className="form-label fw-bold text-dark mb-3 d-flex align-items-center">
                        <i className="fas fa-comment text-primary me-2"></i>
                        رسالة للأستاذ (اختياري)
                      </label>
                      <textarea
                        className="form-control"
                        rows="4"
                        value={bookingData.message}
                        onChange={(e) =>
                          setBookingData({
                            ...bookingData,
                            message: e.target.value,
                          })
                        }
                        placeholder="اكتب رسالة للأستاذ حول اهتمامك بالكورس أو أي استفسارات لديك..."
                        style={{
                          borderRadius: "12px",
                          border: "1px solid #dee2e6",
                          fontSize: "1rem",
                          padding: "12px 15px",
                          resize: "vertical",
                          minHeight: "100px",
                          transition: "all 0.3s ease",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = "#667eea";
                          e.target.style.boxShadow = "0 0 0 0.2rem rgba(102, 126, 234, 0.25)";
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = "#dee2e6";
                          e.target.style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
                        }}
                      />
                    </div>

                    {/* Preferred Time Field */}
                    <div className="mb-4">
                      <label className="form-label fw-bold text-dark mb-3 d-flex align-items-center">
                        <i className="fas fa-clock text-primary me-2"></i>
                        الوقت المفضل للدروس (اختياري)
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        value={bookingData.preferredTime}
                        onChange={(e) =>
                          setBookingData({
                            ...bookingData,
                            preferredTime: e.target.value,
                          })
                        }
                        placeholder="مثال: السبت والأحد من 6 إلى 8 مساءً"
                        style={{
                          borderRadius: "12px",
                          border: "1px solid #dee2e6",
                          padding: "12px 15px",
                          fontSize: "1rem",
                          transition: "all 0.3s ease",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = "#667eea";
                          e.target.style.boxShadow = "0 0 0 0.2rem rgba(102, 126, 234, 0.25)";
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = "#dee2e6";
                          e.target.style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
                        }}
                      />
                      <small className="text-muted mt-2 d-block">
                        <i className="fas fa-lightbulb me-1"></i>
                        حدد الأوقات التي تناسبك ليتمكن الأستاذ من تنسيق المواعيد معك
                      </small>
                    </div>
                  </div>

                  <div
                    className="modal-footer border-0 p-4 mt-auto"
                    style={{
                      background: "linear-gradient(to right, #f8f9fa, #ffffff)",
                      borderTop: "1px solid #e9ecef",
                      borderBottomLeftRadius: "24px",
                      borderBottomRightRadius: "24px",
                      position: "relative",
                      zIndex: 1
                    }}
                  >
                    <div className="d-flex gap-3 w-100 justify-content-center" style={{ position: 'relative', zIndex: 2 }}>
                      <button
                        type="button"
                        className="btn btn-outline-secondary px-4 py-3 fw-bold"
                        onClick={() => {
                          setShowBookingForm(false);
                          setSelectedCourse(null);
                        }}
                        style={{
                          borderRadius: "15px",
                          minWidth: "120px",
                          border: "1px solid #dee2e6",
                          background: "#fff",
                          color: "#6c757d",
                          transition: "all 0.3s ease"
                        }}
                        onMouseOver={(e) => {
                          e.target.style.background = "#f8f9fa";
                        }}
                        onMouseOut={(e) => {
                          e.target.style.background = "#fff";
                        }}
                      >
                        <i className="fas fa-times me-2"></i>إلغاء
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary px-4 py-3 fw-bold shadow"
                        style={{
                          borderRadius: "15px",
                          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                          border: "none",
                          minWidth: "160px",
                          transition: "all 0.3s ease",
                          boxShadow: "0 4px 15px rgba(118, 75, 162, 0.3)"
                        }}
                        onMouseOver={(e) => {
                          e.target.style.opacity = "0.9";
                          e.target.style.transform = "translateY(-2px)";
                        }}
                        onMouseOut={(e) => {
                          e.target.style.opacity = "1";
                          e.target.style.transform = "translateY(0)";
                        }}
                      >
                        <i className="fas fa-paper-plane me-2"></i>إرسال طلب الحجز
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
