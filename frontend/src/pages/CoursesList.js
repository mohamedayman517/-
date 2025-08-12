import React, { useEffect, useState } from "react";
import {
  FaBookOpen,
  FaInfoCircle,
  FaPlus,
  FaEdit,
  FaTrash,
} from "react-icons/fa";
import { useAuth } from "../contexts/AuthContext";
import Swal from "sweetalert2";
import "animate.css";
import "../custom-theme.css";
import "../styles/modal.css";

export default function CoursesList() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [refreshingImage, setRefreshingImage] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    level: "مبتدئ",
  });
  const { user } = useAuth();
  const isProfessor = user && user.role === "professor";

  useEffect(() => {
    async function fetchCourses() {
      setLoading(true);
      setError("");
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const baseUrl =
          window.location.hostname === "localhost"
            ? "http://localhost:5000"
            : "";
        const res = await fetch(`${baseUrl}/api/courses`, {
          headers: {
            Authorization: `Bearer ${user.token || ""}`,
            "Content-Type": "application/json",
          },
        });
        if (res.ok) {
          const data = await res.json();
          setCourses(Array.isArray(data) ? data : []);
        } else {
          const errorData = await res.json();
          throw new Error(errorData.message || "فشل تحميل الكورسات");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, []);

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const baseUrl =
        window.location.hostname === "localhost" ? "http://localhost:5000" : "";
      const res = await fetch(`${baseUrl}/api/courses`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${user.token || ""}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setCourses([...courses, data]);
        setFormData({ title: "", description: "", level: "" });
        setShowAddForm(false);
        Swal.fire({
          title: "تم بنجاح!",
          text: "تم إضافة الكورس بنجاح",
          icon: "success",
          confirmButtonColor: "#28a745",
          confirmButtonText: "رائع!",
          timer: 2000,
          timerProgressBar: true,
          customClass: {
            popup: "animate__animated animate__bounceIn",
          },
        });
      } else {
        Swal.fire({
          title: "خطأ!",
          text: data.message || "فشل إضافة الكورس",
          icon: "error",
          confirmButtonColor: "#dc3545",
          confirmButtonText: "حسناً",
          customClass: {
            popup: "animate__animated animate__shakeX",
          },
        });
      }
    } catch (err) {
      Swal.fire({
        title: "خطأ!",
        text: err.message || "حدث خطأ في إضافة الكورس",
        icon: "error",
        confirmButtonColor: "#dc3545",
        confirmButtonText: "حسناً",
        customClass: {
          popup: "animate__animated animate__shakeX",
        },
      });
    }
  };

  const handleEditCourse = async (e) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const baseUrl =
        window.location.hostname === "localhost" ? "http://localhost:5000" : "";
      const res = await fetch(`${baseUrl}/api/courses/${editingCourse._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${user.token || ""}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        const data = await res.json();
        setCourses(
          courses.map((c) => (c._id === editingCourse._id ? data : c))
        );
        setFormData({ title: "", description: "", level: "" });
        setEditingCourse(null);
        Swal.fire({
          title: "تم بنجاح!",
          text: "تم تعديل الكورس بنجاح",
          icon: "success",
          confirmButtonColor: "#28a745",
          confirmButtonText: "رائع!",
          timer: 2000,
          timerProgressBar: true,
          customClass: {
            popup: "animate__animated animate__bounceIn",
          },
        });
      } else {
        const data = await res.json();
        Swal.fire({
          title: "خطأ!",
          text: data.message || "فشل تعديل الكورس",
          icon: "error",
          confirmButtonColor: "#dc3545",
          confirmButtonText: "حسناً",
          customClass: {
            popup: "animate__animated animate__shakeX",
          },
        });
      }
    } catch (err) {
      Swal.fire({
        title: "خطأ!",
        text: err.message || "حدث خطأ في تعديل الكورس",
        icon: "error",
        confirmButtonColor: "#dc3545",
        confirmButtonText: "حسناً",
        customClass: {
          popup: "animate__animated animate__shakeX",
        },
      });
    }
  };

  const refreshCourseImage = async (courseId, title) => {
    try {
      setRefreshingImage(courseId);
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const baseUrl =
        window.location.hostname === "localhost" ? "http://localhost:5000" : "";
      const res = await fetch(
        `${baseUrl}/api/courses/${courseId}/refresh-image`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${user.token || ""}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ title }),
        }
      );

      if (res.ok) {
        const updatedCourse = await res.json();
        setCourses(
          courses.map((course) =>
            course._id === updatedCourse._id ? updatedCourse : course
          )
        );
        Swal.fire({
          icon: "success",
          title: "تم تحديث الصورة",
          text: "تم تحديث صورة الكورس بنجاح",
          confirmButtonText: "حسنًا",
          confirmButtonColor: "#28a745",
          timer: 2000,
          timerProgressBar: true,
        });
      } else {
        throw new Error("فشل في تحديث الصورة");
      }
    } catch (err) {
      console.error("Error refreshing image:", err);
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "حدث خطأ أثناء تحديث الصورة",
        confirmButtonText: "حسنًا",
        confirmButtonColor: "#dc3545",
      });
    } finally {
      setRefreshingImage(null);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    const result = await Swal.fire({
      title: "حذف الكورس",
      text: "هل أنت متأكد من حذف هذا الكورس؟ لن يمكن استرجاعه لاحقاً!",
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

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const baseUrl =
        window.location.hostname === "localhost" ? "http://localhost:5000" : "";
      const res = await fetch(`${baseUrl}/api/courses/${courseId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${user.token || ""}`,
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        setCourses(courses.filter((c) => c._id !== courseId));
        Swal.fire({
          title: "تم الحذف!",
          text: "تم حذف الكورس بنجاح",
          icon: "success",
          confirmButtonColor: "#28a745",
          confirmButtonText: "حسناً",
          timer: 2000,
          timerProgressBar: true,
          customClass: {
            popup: "animate__animated animate__fadeInDown",
          },
        });
      } else {
        const data = await res.json();
        Swal.fire({
          title: "خطأ!",
          text: data.message || "فشل حذف الكورس",
          icon: "error",
          confirmButtonColor: "#dc3545",
          confirmButtonText: "حسناً",
          customClass: {
            popup: "animate__animated animate__shakeX",
          },
        });
      }
    } catch (err) {
      Swal.fire({
        title: "خطأ!",
        text: "حدث خطأ في حذف الكورس",
        icon: "error",
        confirmButtonColor: "#dc3545",
        confirmButtonText: "حسناً",
        customClass: {
          popup: "animate__animated animate__shakeX",
        },
      });
    }
  };

  const startEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      description: course.description || course.desc,
      level: course.level || "مبتدئ",
    });
  };

  if (loading)
    return (
      <div className="text-center py-5 fw-bold text-white">
        جاري تحميل الكورسات...
      </div>
    );
  if (error)
    return <div className="alert alert-danger text-center my-5">{error}</div>;

  return (
    <div
      className="min-vh-100 d-flex flex-column align-items-center position-relative animate__animated animate__fadeIn"
      style={{
        background:
          "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
        padding: "2rem 0",
      }}
    >
      <div
        className="overlay position-absolute top-0 start-0 w-100 h-100"
        style={{ background: "rgba(30, 41, 59, 0.7)", zIndex: 1 }}
      />
      <div className="container position-relative" style={{ zIndex: 2 }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="text-white mb-0 animate__animated animate__fadeInDown">
            قائمة الكورسات
          </h2>
          {isProfessor && (
            <button
              className="btn btn-success animate__animated animate__fadeInDown"
              onClick={() => setShowAddForm(true)}
            >
              <FaPlus className="me-2" /> إضافة كورس جديد
            </button>
          )}
        </div>
        {courses.length === 0 ? (
          <div className="alert alert-warning text-center my-5 animate__animated animate__fadeInUp">
            لا توجد كورسات متاحة حالياً.
          </div>
        ) : (
          <div className="row justify-content-center">
            {courses.map((course) => (
              <div key={course.id || course._id} className="col-md-4 mb-4">
                <div
                  className="card shadow-sm h-100 animate__animated animate__zoomIn overflow-hidden"
                  style={{
                    background: "rgba(255, 255, 255, 0.1)",
                    backdropFilter: "blur(10px)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    borderRadius: "15px",
                    transition: "transform 0.3s ease, box-shadow 0.3s ease",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {/* Course Image or Gradient Background */}
                  <div
                    className="position-relative"
                    style={{
                      height: "140px",
                      background: course.imageUrl
                        ? `url(${course.imageUrl}) center/cover no-repeat`
                        : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                  >
                    {!course.imageUrl && (
                      <i
                        className="fas fa-book-open"
                        style={{
                          fontSize: "3rem",
                          color: "rgba(255, 255, 255, 0.8)",
                        }}
                      ></i>
                    )}
                    {course.level && (
                      <span
                        className="position-absolute top-3 start-3 badge"
                        style={{
                          background: "rgba(0, 0, 0, 0.5)",
                          backdropFilter: "blur(10px)",
                          color: "white",
                          border: "1px solid rgba(255, 255, 255, 0.3)",
                          fontWeight: "500",
                          padding: "0.35em 0.8em",
                          borderRadius: "50px",
                        }}
                      >
                        {course.level}
                      </span>
                    )}
                  </div>

                  {/* Course Content */}
                  <div className="p-4">
                    <h5 className="card-title text-white fw-bold mb-2">
                      {course.title}
                    </h5>
                    <p
                      className="card-text text-white-50 mb-4"
                      style={{
                        minHeight: "60px",
                        fontSize: "0.95rem",
                        lineHeight: "1.6",
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {course.desc || course.description || "لا يوجد وصف متوفر"}
                    </p>
                    <div className="mt-auto pt-3 d-flex gap-2">
                      {isProfessor && (
                        <>
                          <button
                            className="btn btn-sm btn-outline-info"
                            onClick={() =>
                              refreshCourseImage(course._id, course.title)
                            }
                            disabled={refreshingImage === course._id}
                            style={{
                              borderRadius: "50px",
                              padding: "0.25rem 0.75rem",
                              borderWidth: "2px",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.25rem",
                            }}
                            title="تحديث الصورة"
                          >
                            {refreshingImage === course._id ? (
                              <>
                                <span
                                  className="spinner-border spinner-border-sm"
                                  role="status"
                                  aria-hidden="true"
                                ></span>
                                جاري التحميل...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-sync-alt"></i>
                                <span className="d-none d-md-inline">
                                  تحديث الصورة
                                </span>
                              </>
                            )}
                          </button>
                          <button
                            className="btn btn-sm btn-warning"
                            onClick={() => startEdit(course)}
                            style={{
                              borderRadius: "50px",
                              padding: "0.25rem 0.75rem",
                              border: "none",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.25rem",
                            }}
                          >
                            <FaEdit />
                            <span className="d-none d-md-inline">تعديل</span>
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDeleteCourse(course._id)}
                            style={{
                              borderRadius: "50px",
                              padding: "0.25rem 0.75rem",
                              border: "none",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.25rem",
                            }}
                          >
                            <FaTrash />
                            <span className="d-none d-md-inline">حذف</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Course Modal */}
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
                pointerEvents: "auto"
              }}
            >
              <div className="modal-header modal-header-custom p-4">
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
                      className="fas fa-plus text-primary"
                      style={{ fontSize: "1.5rem" }}
                    ></i>
                  </div>
                  <div>
                    <h4 className="modal-title text-white fw-bold mb-1">
                      إضافة كورس جديد
                    </h4>
                    <p
                      className="text-white-50 mb-0"
                      style={{ fontSize: "0.9rem" }}
                    >
                      أضف كورس جديد للمنصة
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
                  onClick={() => setShowAddForm(false)}
                ></button>
              </div>
              <form
                onSubmit={handleAddCourse}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                }}
              >
                <div
                  className="modal-body modal-body-custom"
                  style={{ overflowY: "auto", flex: "1" }}
                >
                  <div className="mb-4">
                    <label className="form-label form-label-custom">
                      <i className="fas fa-heading text-primary me-2"></i>
                      عنوان الكورس
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-custom"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      required
                      placeholder="أدخل عنوانًا جذابًا للكورس"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label form-label-custom">
                      <i className="fas fa-layer-group text-primary me-2"></i>
                      مستوى الكورس
                    </label>
                    <select
                      className="form-select form-control-custom"
                      value={formData.level}
                      onChange={(e) =>
                        setFormData({ ...formData, level: e.target.value })
                      }
                    >
                      <option value="مبتدئ">مبتدئ</option>
                      <option value="متوسط">متوسط</option>
                      <option value="متقدم">متقدم</option>
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="form-label form-label-custom">
                      <i className="fas fa-align-left text-primary me-2"></i>
                      وصف الكورس
                    </label>
                    <textarea
                      className="form-control form-control-custom"
                      rows="4"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      placeholder="أدخل وصفًا تفصيليًا للكورس"
                      style={{
                        borderRadius: "15px",
                        border: "2px solid #e9ecef",
                        fontSize: "1rem",
                        padding: "15px",
                        resize: "vertical",
                        minHeight: "100px",
                      }}
                      required
                    ></textarea>
                  </div>
                </div>

                <div
                  className="modal-footer border-0 p-4"
                  style={{
                    flexShrink: 0,
                    background: "linear-gradient(to right, #f8f9fa, #ffffff)",
                    borderTop: "1px solid #e9ecef",
                  }}
                >
                  <div className="d-flex gap-3 w-100 justify-content-center">
                    <button
                      type="button"
                      className="btn btn-secondary-custom"
                      onClick={() => setShowAddForm(false)}
                      style={{ minWidth: "120px" }}
                    >
                      <i className="fas fa-times me-2"></i>إلغاء
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary-custom"
                      style={{ minWidth: "160px" }}
                    >
                      <i className="fas fa-plus me-2"></i>إضافة الكورس
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Course Modal */}
      {editingCourse && (
        <div
          className="modal d-block"
          style={{
            backgroundColor: "rgba(0,0,0,0.7)",
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            zIndex: 1050,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            style={{ margin: 0, maxHeight: "90vh" }}
          >
            <div
              className="modal-content animate__animated animate__zoomIn"
              style={{
                borderRadius: "25px",
                border: "none",
                boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
                overflow: "hidden",
                maxHeight: "90vh",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                className="modal-header border-0 p-4"
                style={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  position: "relative",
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
                      className="fas fa-edit text-primary"
                      style={{ fontSize: "1.5rem" }}
                    ></i>
                  </div>
                  <div>
                    <h4 className="modal-title text-white fw-bold mb-1">
                      تعديل الكورس
                    </h4>
                    <p
                      className="text-white-50 mb-0"
                      style={{ fontSize: "0.9rem" }}
                    >
                      تحديث معلومات الكورس
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white position-absolute"
                  style={{ top: "20px", right: "20px" }}
                  onClick={() => setEditingCourse(null)}
                ></button>
              </div>
              <form
                onSubmit={handleEditCourse}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                }}
              >
                <div
                  className="modal-body p-5"
                  style={{ overflowY: "auto", flex: "1" }}
                >
                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark mb-3">
                      <i className="fas fa-heading text-primary me-2"></i>
                      عنوان الكورس
                    </label>
                    <input
                      type="text"
                      className="form-control shadow-sm"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      required
                      placeholder="أدخل عنوانًا جذابًا للكورس"
                      style={{
                        borderRadius: "15px",
                        border: "2px solid #e9ecef",
                        fontSize: "1rem",
                        padding: "15px",
                      }}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark mb-3">
                      <i className="fas fa-layer-group text-primary me-2"></i>
                      مستوى الكورس
                    </label>
                    <select
                      className="form-select shadow-sm"
                      value={formData.level}
                      onChange={(e) =>
                        setFormData({ ...formData, level: e.target.value })
                      }
                      style={{
                        borderRadius: "15px",
                        border: "2px solid #e9ecef",
                        fontSize: "1rem",
                        padding: "15px",
                      }}
                    >
                      <option value="مبتدئ">مبتدئ</option>
                      <option value="متوسط">متوسط</option>
                      <option value="متقدم">متقدم</option>
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark mb-3">
                      <i className="fas fa-align-left text-primary me-2"></i>
                      وصف الكورس
                    </label>
                    <textarea
                      className="form-control shadow-sm"
                      rows="4"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      placeholder="أدخل وصفًا تفصيليًا للكورس"
                      style={{
                        borderRadius: "15px",
                        border: "2px solid #e9ecef",
                        fontSize: "1rem",
                        padding: "15px",
                        resize: "vertical",
                        minHeight: "100px",
                      }}
                      required
                    ></textarea>
                  </div>
                </div>

                <div
                  className="modal-footer border-0 p-4 bg-light"
                  style={{ flexShrink: 0 }}
                >
                  <div className="d-flex gap-3 w-100 justify-content-center">
                    <button
                      type="button"
                      className="btn btn-outline-secondary px-4 py-3 fw-bold"
                      onClick={() => setEditingCourse(null)}
                      style={{ borderRadius: "15px", minWidth: "120px" }}
                    >
                      <i className="fas fa-times me-2"></i>إلغاء
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary px-4 py-3 fw-bold shadow"
                      style={{
                        borderRadius: "15px",
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        border: "none",
                        minWidth: "160px",
                      }}
                    >
                      <i className="fas fa-save me-2"></i>حفظ التعديلات
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
