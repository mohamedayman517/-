import React, { useEffect, useState } from "react";
import { FaPlus, FaTrash, FaSpinner, FaEdit, FaEye, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { useAuth } from "../contexts/AuthContext";
import { apiRequest } from "../utils/api";
import Swal from "sweetalert2";
import "animate.css";
import "../custom-theme.css";

const initialFormData = {
  title: "",
  courseId: "",
  description: "",
  duration: 30, // in minutes
  passingScore: 60, // percentage
  questions: [
    {
      text: "",
      options: ["", "", "", ""],
      correctOption: 0,
      points: 1
    }
  ]
};

export default function Exams() {
  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [formErrors, setFormErrors] = useState({});
  const [activeTab, setActiveTab] = useState("available"); // 'available' or 'completed'
  
  const { user } = useAuth();
  const isProfessor = user?.role === "professor";
  
  // Filter exams based on active tab and user role
  const filteredExams = exams.filter(exam => {
    if (isProfessor) return true;
    if (activeTab === "available") return !exam.completedBy?.includes(user?._id);
    return exam.completedBy?.includes(user?._id);
  });

  // Validate exam form
  const validateForm = () => {
    const errors = {};
    if (!formData.title.trim()) errors.title = "عنوان الامتحان مطلوب";
    if (!formData.courseId) errors.courseId = "يجب اختيار المادة";
    if (formData.duration < 5) errors.duration = "مدة الامتحان يجب أن تكون 5 دقائق على الأقل";
    if (formData.passingScore < 0 || formData.passingScore > 100) {
      errors.passingScore = "يجب أن تكون النجة النهائية بين 0 و 100";
    }
    
    // Validate questions
    formData.questions.forEach((q, qIndex) => {
      if (!q.text.trim()) {
        errors[`question_${qIndex}`] = "نص السؤال مطلوب";
      }
      
      // Validate options
      q.options.forEach((opt, oIndex) => {
        if (!opt.trim()) {
          errors[`option_${qIndex}_${oIndex}`] = "النص الخاص بالخيار مطلوب";
        }
      });
      
      // Validate correct answer
      if (q.correctOption === undefined || q.correctOption === null) {
        errors[`correct_${qIndex}`] = "يجب تحديد الإجابة الصحيحة";
      }
    });
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Fetch exams and courses
  useEffect(() => {
    const fetchData = async () => {
      if (!user?.token) {
        setError("يرجى تسجيل الدخول أولاً");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        // Fetch exams with error handling
        const [examsResponse, coursesResponse] = await Promise.allSettled([
          apiRequest("/api/exams"),
          isProfessor ? apiRequest("/api/courses") : Promise.resolve([])
        ]);

        // Process exams response
        if (examsResponse.status === "fulfilled") {
          const examsData = examsResponse.value;
          const examsArray = Array.isArray(examsData) 
            ? examsData 
            : (Array.isArray(examsData?.exams) ? examsData.exams : []);
          setExams(examsArray);
        } else {
          console.error("Error fetching exams:", examsResponse.reason);
          setError("فشل في تحميل الامتحانات. يرجى المحاولة مرة أخرى.");
        }

        // Process courses response (for professors only)
        if (isProfessor) {
          if (coursesResponse.status === "fulfilled") {
            const coursesArray = Array.isArray(coursesResponse.value) 
              ? coursesResponse.value 
              : [];
            setCourses(coursesArray);
          } else {
            console.error("Error fetching courses:", coursesResponse.reason);
            // Don't show error to user for courses, just log it
          }
        }
      } catch (err) {
        console.error("Unexpected error:", err);
        setError("حدث خطأ غير متوقع. يرجى تحديث الصفحة والمحاولة مرة أخرى.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, isProfessor]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle question text change
  const handleQuestionChange = (index, text) => {
    const updatedQuestions = [...formData.questions];
    updatedQuestions[index].text = text;
    setFormData(prev => ({
      ...prev,
      questions: updatedQuestions
    }));
  };

  // Handle option change for a question
  const handleOptionChange = (questionIndex, optionIndex, value) => {
    const updatedQuestions = [...formData.questions];
    updatedQuestions[questionIndex].options[optionIndex] = value;
    setFormData(prev => ({
      ...prev,
      questions: updatedQuestions
    }));
  };

  // Handle correct option change
  const handleCorrectOptionChange = (questionIndex, optionIndex) => {
    const updatedQuestions = [...formData.questions];
    updatedQuestions[questionIndex].correctOption = optionIndex;
    setFormData(prev => ({
      ...prev,
      questions: updatedQuestions
    }));
  };

  // Add new question
  const addNewQuestion = () => {
    setFormData(prev => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          text: "",
          options: ["", "", "", ""],
          correctOption: 0,
          points: 1
        }
      ]
    }));
  };

  // Handle correct answer selection
  const handleCorrectAnswerChange = (qIndex, optionIndex) => {
    const updatedQuestions = [...formData.questions];
    updatedQuestions[qIndex].correctOption = optionIndex;
    setFormData(prev => ({
      ...prev,
      questions: updatedQuestions
    }));
  };

  // Add new question
  const addQuestion = () => {
    setFormData(prev => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          text: "",
          options: ["", "", "", ""],
          correctOption: 0,
          points: 1
        }
      ]
    }));
  };

  // Remove question
  const removeQuestion = (index) => {
    if (formData.questions.length <= 1) {
      Swal.fire({
        title: "لا يمكن حذف السؤال",
        text: "يجب أن يحتوي الامتحان على سؤال واحد على الأقل",
        icon: "warning",
        confirmButtonColor: "#0d6efd",
      });
      return;
    }
    
    const updatedQuestions = formData.questions.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      questions: updatedQuestions
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      Swal.fire({
        title: "خطأ في البيانات",
        text: "يرجى مراجعة البيانات المدخلة",
        icon: "error",
        confirmButtonColor: "#dc3545",
      });
      return;
    }

    setSubmitting(true);
    try {
      // Your form submission logic here
      // ...
    } catch (err) {
      console.error("Error submitting form:", err);
      setError("حدث خطأ أثناء حفظ البيانات. يرجى المحاولة مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  };

  // Render loading state
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "300px" }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">جاري التحميل...</span>
          </div>
          <p className="mt-2">جاري تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );
  }
  

  const handleDeleteExam = async (examId) => {
    const result = await Swal.fire({
      title: "حذف الامتحان",
      text: "هل أنت متأكد من حذف هذا الامتحان؟ لن يمكن استرجاعه لاحقاً!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "نعم، احذفه!",
      cancelButtonText: "إلغاء",
      background: "#fff",
      customClass: {
        popup: "animate__animated animate__zoomIn",
      },
    });

    if (!result.isConfirmed) return;

    if (!user || !user.token) {
      Swal.fire({
        title: "خطأ!",
        text: "يرجى تسجيل الدخول أولاً",
        icon: "error",
        confirmButtonColor: "#dc3545",
        confirmButtonText: "حسناً",
      });
      return;
    }

    try {
      await apiRequest(`/api/exams/${examId}`, {
        method: "DELETE",
      });

      setExams(exams.filter((exam) => exam._id !== examId));
      Swal.fire({
        title: "تم الحذف!",
        text: "تم حذف الامتحان بنجاح",
        icon: "success",
        confirmButtonColor: "#28a745",
        confirmButtonText: "حسناً",
        timer: 2000,
        timerProgressBar: true,
        customClass: {
          popup: "animate__animated animate__fadeInDown",
        },
      });
    } catch (err) {
      Swal.fire({
        title: "خطأ!",
        text: "حدث خطأ في حذف الامتحان",
        icon: "error",
        confirmButtonColor: "#dc3545",
        confirmButtonText: "حسناً",
        customClass: {
          popup: "animate__animated animate__shakeX",
        },
      });
    }
  };

  if (loading)
    return (
      <div className="text-center py-5 fw-bold text-white">
        جاري تحميل الامتحانات...
      </div>
    );
  if (error)
    return <div className="alert alert-danger text-center my-5">{error}</div>;

  // Render loading state
  if (loading) {
    return (
      <div className="text-center py-5 fw-bold text-white">
        جاري تحميل الامتحانات...
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-12">
            <div className="alert alert-danger text-center">
              <h4 className="mb-3 fw-bold">حدث خطأ!</h4>
              <p className="mb-4">{error}</p>
              <button
                className="btn btn-light px-4 py-2 fw-bold"
                onClick={() => window.location.reload()}
                style={{ borderRadius: "25px" }}
              >
                <i className="fas fa-redo me-2"></i>إعادة المحاولة
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render empty state
  if (!exams || !Array.isArray(exams) || exams.length === 0) {
    return (
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-12">
            <div 
              className="card border-0 shadow-lg my-5 animate__animated animate__fadeInUp"
              style={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              }}
            >
              <div className="card-body text-center py-5">
                <div className="mb-4">
                  <i 
                    className="fas fa-clipboard-list" 
                    style={{
                      fontSize: "4rem",
                      color: "rgba(255,255,255,0.8)",
                    }}
                  />
                </div>
                <h4 className="text-white mb-3 fw-bold">
                  لا توجد امتحانات حالياً
                </h4>
                <p className="text-white-50 mb-0">
                  سيتم عرض الامتحانات هنا عند إضافتها
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="container py-4">
      {/* Header Section */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4">
        <h2 className="mb-3 mb-md-0">
          {isProfessor ? 'إدارة الامتحانات' : 'الامتحانات المتاحة'}
        </h2>
        
        {isProfessor && (
          <div className="d-flex gap-2">
            <button
              className="btn btn-primary"
              onClick={() => setShowAddForm(true)}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <FaSpinner className="fa-spin me-2" />
                  جاري الإضافة...
                </>
              ) : (
                <>
                  <FaPlus className="me-2" />
                  إضافة امتحان جديد
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Exams List */}
      <div className="row justify-content-center">
        {exams.map((exam, index) => (
          <div key={exam._id || exam.id || index} className="col-md-4 mb-4">
            <div 
              className="card border-0 shadow-lg h-100 animate__animated animate__zoomIn"
              style={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                borderRadius: "20px",
              }}>
              <div className="card-body p-4">
                <div className="mb-3">
                  <h5 className="text-white fw-bold mb-2">
                    {exam.title || "امتحان غير معنون"}
                  </h5>
                  <span 
                    className={`badge ${exam.status === "متاح" ? "bg-success" : "bg-warning"} px-3 py-1`}
                    style={{ borderRadius: "15px" }}>
                    <i className="fas fa-circle me-1" style={{ fontSize: "0.5rem" }}></i>
                    {exam.status || "غير محدد"}
                  </span>
                </div>

                {exam.courseId?.title && (
                  <div className="mb-3">
                    <small className="text-white-50">
                      <i className="fas fa-book me-1"></i>
                      مرتبط بكورس: {exam.courseId.title}
                    </small>
                  </div>
                )}

                <div className="mb-3">
                  <small className="text-white-50">
                    <i className="fas fa-calendar me-1"></i>
                    تاريخ الإنشاء: {new Date(exam.createdAt).toLocaleDateString("ar-EG")}
                  </small>
                </div>

                {isProfessor ? (
                  <div className="mt-4 d-flex gap-2">
                    <button
                      className="btn btn-light btn-sm px-3 py-2 fw-bold flex-grow-1"
                      onClick={() => handleDeleteExam(exam._id)}
                      style={{ borderRadius: "15px" }}>
                      <FaTrash className="me-1" /> حذف الامتحان
                    </button>
                  </div>
                ) : (
                  <div className="mt-4">
                    <button
                      className="btn btn-light btn-sm px-3 py-2 fw-bold w-100"
                      style={{ borderRadius: "15px" }}
                      disabled>
                      <i className="fas fa-eye me-1"></i>عرض الامتحان
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
        {showAddForm && (
          <div
            className="modal-backdrop-custom"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1050,
              display: "flex",
              alignItems: "flex-start",
              paddingTop: "5%",
              justifyContent: "center",
              backgroundColor: "rgba(0,0,0,0.7)",
              backdropFilter: "blur(5px)",
              WebkitBackdropFilter: "blur(5px)",
              padding: "20px",
              overflowY: "auto"
            }}
            onClick={() => setShowAddForm(false)}
          >
            <div
              className="modal-dialog modal-dialog-centered"
              style={{
                width: "100%",
                maxWidth: "600px",
                margin: 0,
                pointerEvents: "none"
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="modal-content animate__animated animate__fadeInUp"
                style={{
                  borderRadius: "25px",
                  border: "none",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
                  overflow: "hidden",
                  maxHeight: "90vh",
                  display: "flex",
                  flexDirection: "column",
                  fontFamily: "'Cairo', sans-serif",
                  pointerEvents: "auto",
                  background: "#fff"
                }}
              >
                <div className="modal-header modal-header-custom p-4" style={{
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  borderTopLeftRadius: "24px",
                  borderTopRightRadius: "24px"
                }}>
                  <div className="d-flex align-items-center">
                    <div
                      className="bg-white rounded-circle p-3 me-3"
                      style={{
                        width: "60px",
                        height: "60px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      <i
                        className="fas fa-file-alt text-primary"
                        style={{ fontSize: "1.5rem", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent" }}
                      ></i>
                    </div>
                    <div>
                      <h4 className="modal-title text-white fw-bold mb-1">
                        إضافة امتحان جديد
                      </h4>
                      <p className="text-white-50 mb-0" style={{ fontSize: "0.9rem" }}>
                        إنشاء امتحان جديد للطلاب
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
                      fontSize: "1.1rem"
                    }}
                    onClick={() => setShowAddForm(false)}
                  ></button>
                </div>
                <form
                  onSubmit={handleSubmit}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                  }}
                >
                  <div
                    className="modal-body p-4"
                    style={{
                      overflowY: "auto",
                      flex: "1",
                      background: "#fff",
                      padding: "2rem"
                    }}
                  >
                    <div className="mb-4">
                      <label className="form-label fw-bold text-dark mb-2">
                        <i className="fas fa-heading text-primary me-2"></i>
                        عنوان الامتحان
                      </label>
                      <div className="input-group">
                        <input
                          type="text"
                          className="form-control form-control-lg"
                          value={formData.title}
                          onChange={(e) =>
                            setFormData({ ...formData, title: e.target.value })
                          }
                          required
                          placeholder="أدخل عنوان الامتحان"
                          style={{
                            borderRadius: "12px",
                            border: "1px solid #dee2e6",
                            padding: "12px 20px",
                            fontSize: "1rem",
                            transition: "all 0.3s ease"
                          }}
                        />
                      </div>
                    </div>
                    
                    {courses.length > 0 && (
                      <div className="mb-4">
                        <label className="form-label fw-bold text-dark mb-2">
                          <i className="fas fa-book text-primary me-2"></i>
                          الكورس المرتبط (اختياري)
                        </label>
                        <div className="input-group">
                          <select
                            className="form-select form-select-lg"
                            value={formData.courseId}
                            onChange={(e) =>
                              setFormData({ ...formData, courseId: e.target.value })
                            }
                            style={{
                              borderRadius: "12px",
                              border: "1px solid #dee2e6",
                              padding: "12px 20px",
                              fontSize: "1rem",
                              cursor: "pointer",
                              appearance: "none",
                              backgroundImage: "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e\")",
                              backgroundRepeat: "no-repeat",
                              backgroundPosition: "left 0.75rem center",
                              backgroundSize: "16px 12px",
                              paddingLeft: "2.5rem",
                              transition: "all 0.3s ease"
                            }}
                          >
                            <option value="">اختر الكورس (اختياري)</option>
                            {courses.map((course) => (
                              <option key={course._id} value={course._id}>
                                {course.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                    
                    <div className="mb-4">
                      <small className="text-muted d-block">
                        <i className="fas fa-lightbulb me-1"></i>
                        يمكنك إضافة الأسئلة لاحقاً بعد إنشاء الامتحان من خلال صفحة
                        تفاصيل الامتحان
                      </small>
                    </div>
                  </div>

                  <div
                    className="modal-footer border-0 p-4"
                    style={{
                      flexShrink: 0,
                      background: "linear-gradient(to right, #f8f9fa, #ffffff)",
                      borderTop: "1px solid #e9ecef",
                      borderBottomLeftRadius: "24px",
                      borderBottomRightRadius: "24px"
                    }}
                  >
                    <div className="d-flex gap-3 w-100 justify-content-center">
                      <button
                        type="button"
                        className="btn btn-outline-secondary px-4 py-3 fw-bold"
                        onClick={() => setShowAddForm(false)}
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
                        <i className="fas fa-plus me-2"></i>إضافة الامتحان
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        
      )}
    </div>
    </>
  );
}


