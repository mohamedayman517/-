import React, { useEffect, useState, useCallback } from 'react';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaFilter, FaTimes } from 'react-icons/fa';
import { apiRequest } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import 'animate.css';
import '../custom-theme.css';

export default function Evaluations() {
  const { user } = useAuth();
  const isProfessor = user?.role === 'professor';
  
  const [evaluations, setEvaluations] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    courseId: '',
    studentId: '',
    minGrade: '',
    maxGrade: ''
  });
  
  const [formData, setFormData] = useState({
    student: '',
    course: '',
    grade: '',
    feedback: ''
  });
  
  const [formErrors, setFormErrors] = useState({});

  const fetchEvaluations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Build query string from filters
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value);
      });
      
      const data = await apiRequest(`/api/evaluations?${queryParams.toString()}`);
      setEvaluations(Array.isArray(data) ? data : (data.evaluations || []));
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء جلب التقييمات');
    } finally {
      setLoading(false);
    }
  }, [filters]);
  
  const fetchCourses = async () => {
    try {
      const data = await apiRequest('/api/courses');
      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };
  
  const fetchStudents = async () => {
    if (!isProfessor) return;
    try {
      const data = await apiRequest('/api/users/students');
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching students:', err);
    }
  };
  
  useEffect(() => {
    fetchEvaluations();
  }, [fetchEvaluations]);
  
  useEffect(() => {
    if (isProfessor) {
      fetchCourses();
      fetchStudents();
    }
  }, [isProfessor]);
  
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const resetFilters = () => {
    setFilters({
      search: '',
      courseId: '',
      studentId: '',
      minGrade: '',
      maxGrade: ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field when user types
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  
  const validateForm = () => {
    const errors = {};
    if (!formData.student) errors.student = 'يجب اختيار الطالب';
    if (!formData.course) errors.course = 'يجب اختيار المادة';
    if (!formData.grade) {
      errors.grade = 'يجب إدخال الدرجة';
    } else if (isNaN(formData.grade) || formData.grade < 0 || formData.grade > 100) {
      errors.grade = 'يجب أن تكون الدرجة بين 0 و 100';
    }
    if (!formData.feedback.trim()) errors.feedback = 'يجب إدخال التقييم';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    try {
      setLoading(true);
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId 
        ? `/api/evaluations/${editingId}` 
        : '/api/evaluations';
      
      const response = await apiRequest(url, {
        method,
        body: formData
      });
      
      // Refresh evaluations list
      await fetchEvaluations();
      
      // Reset form and close it
      setFormData({
        student: '',
        course: '',
        grade: '',
        feedback: ''
      });
      setEditingId(null);
      setShowForm(false);
      
      // Show success message
      alert(editingId ? 'تم تحديث التقييم بنجاح' : 'تم إضافة التقييم بنجاح');
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء حفظ التقييم');
    } finally {
      setLoading(false);
    }
  };
  
  const handleEdit = (evaluation) => {
    setFormData({
      student: evaluation.student._id,
      course: evaluation.course._id,
      grade: evaluation.grade,
      feedback: evaluation.feedback
    });
    setEditingId(evaluation._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا التقييم؟')) return;
    
    try {
      setLoading(true);
      await apiRequest(`/api/evaluations/${id}`, { method: 'DELETE' });
      await fetchEvaluations();
      alert('تم حذف التقييم بنجاح');
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء حذف التقييم');
    } finally {
      setLoading(false);
    }
  };
  
  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      student: '',
      course: '',
      grade: '',
      feedback: ''
    });
    setFormErrors({});
  };

  if (loading && evaluations.length === 0) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-50">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">جاري التحميل...</span>
        </div>
        <span className="ms-2">جاري تحميل التقييمات...</span>
      </div>
    );
  }
  
  if (error) return <div className="alert alert-danger text-center my-5">{error}</div>;

  return (
    <div className="container py-4">
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="mb-0">التقييمات</h2>
            {isProfessor && (
              <button 
                className="btn btn-primary"
                onClick={() => setShowForm(!showForm)}
                disabled={loading}
              >
                <FaPlus className="me-2" />
                {showForm ? 'إلغاء' : 'إضافة تقييم جديد'}
              </button>
            )}
          </div>
          
          {/* Add/Edit Form */}
          {showForm && (
            <div className="card mb-4">
              <div className="card-header bg-primary text-white">
                {editingId ? 'تعديل التقييم' : 'إضافة تقييم جديد'}
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">الطالب</label>
                      <select 
                        className={`form-select ${formErrors.student ? 'is-invalid' : ''}`}
                        name="student"
                        value={formData.student}
                        onChange={handleInputChange}
                        disabled={!!editingId}
                      >
                        <option value="">اختر الطالب</option>
                        {students.map(student => (
                          <option key={student._id} value={student._id}>
                            {student.name} - {student.email}
                          </option>
                        ))}
                      </select>
                      {formErrors.student && (
                        <div className="invalid-feedback">{formErrors.student}</div>
                      )}
                    </div>
                    
                    <div className="col-md-6">
                      <label className="form-label">المادة</label>
                      <select 
                        className={`form-select ${formErrors.course ? 'is-invalid' : ''}`}
                        name="course"
                        value={formData.course}
                        onChange={handleInputChange}
                      >
                        <option value="">اختر المادة</option>
                        {courses.map(course => (
                          <option key={course._id} value={course._id}>
                            {course.title}
                          </option>
                        ))}
                      </select>
                      {formErrors.course && (
                        <div className="invalid-feedback">{formErrors.course}</div>
                      )}
                    </div>
                    
                    <div className="col-md-6">
                      <label className="form-label">الدرجة (0-100)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        className={`form-control ${formErrors.grade ? 'is-invalid' : ''}`}
                        name="grade"
                        value={formData.grade}
                        onChange={handleInputChange}
                      />
                      {formErrors.grade && (
                        <div className="invalid-feedback">{formErrors.grade}</div>
                      )}
                    </div>
                    
                    <div className="col-12">
                      <label className="form-label">التقييم</label>
                      <textarea
                        className={`form-control ${formErrors.feedback ? 'is-invalid' : ''}`}
                        name="feedback"
                        rows="3"
                        value={formData.feedback}
                        onChange={handleInputChange}
                      />
                      {formErrors.feedback && (
                        <div className="invalid-feedback">{formErrors.feedback}</div>
                      )}
                    </div>
                    
                    <div className="col-12 d-flex justify-content-end gap-2">
                      <button 
                        type="button" 
                        className="btn btn-outline-secondary"
                        onClick={handleCancel}
                        disabled={loading}
                      >
                        إلغاء
                      </button>
                      <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={loading}
                      >
                        {loading ? 'جاري الحفظ...' : 'حفظ'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
          
          {/* Filters */}
          <div className="card mb-4">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <FaFilter className="me-2" />
                <span>تصفية النتائج</span>
              </div>
              <button 
                className="btn btn-sm btn-outline-secondary"
                onClick={resetFilters}
              >
                <FaTimes className="me-1" />
                مسح الفلاتر
              </button>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">بحث</label>
                  <div className="input-group">
                    <span className="input-group-text"><FaSearch /></span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="ابحث بالطالب أو المادة..."
                      name="search"
                      value={filters.search}
                      onChange={handleFilterChange}
                    />
                  </div>
                </div>
                
                {isProfessor && (
                  <div className="col-md-4">
                    <label className="form-label">الطالب</label>
                    <select 
                      className="form-select"
                      name="studentId"
                      value={filters.studentId}
                      onChange={handleFilterChange}
                    >
                      <option value="">جميع الطلاب</option>
                      {students.map(student => (
                        <option key={student._id} value={student._id}>
                          {student.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                <div className="col-md-4">
                  <label className="form-label">المادة</label>
                  <select 
                    className="form-select"
                    name="courseId"
                    value={filters.courseId}
                    onChange={handleFilterChange}
                  >
                    <option value="">جميع المواد</option>
                    {courses.map(course => (
                      <option key={course._id} value={course._id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="col-md-6">
                  <label className="form-label">الدرجة الأدنى</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="form-control"
                    placeholder="0"
                    name="minGrade"
                    value={filters.minGrade}
                    onChange={handleFilterChange}
                  />
                </div>
                
                <div className="col-md-6">
                  <label className="form-label">الدرجة القصوى</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="form-control"
                    placeholder="100"
                    name="maxGrade"
                    value={filters.maxGrade}
                    onChange={handleFilterChange}
                  />
                </div>
              </div>
            </div>
          </div>
          
          {/* Evaluations List */}
          {evaluations.length === 0 ? (
            <div className="alert alert-warning text-center my-5">
              لا توجد تقييمات متطابقة مع معايير البحث
            </div>
          ) : (
            <div className="row">
              {evaluations.map(evaluation => (
                <div key={evaluation._id} className="col-md-6 col-lg-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <h5 className="card-title text-primary mb-0">
                          {evaluation.course?.title || 'مادة غير معروفة'}
                        </h5>
                        <span className={`badge ${evaluation.grade >= 50 ? 'bg-success' : 'bg-danger'}`}>
                          {evaluation.grade}%
                        </span>
                      </div>
                      
                      <div className="mb-3">
                        <p className="mb-1">
                          <strong>الطالب:</strong> {evaluation.student?.name || 'غير معروف'}
                        </p>
                        <p className="mb-1">
                          <strong>المدرس:</strong> {evaluation.professor?.name || 'غير معروف'}
                        </p>
                        <p className="mb-0">
                          <strong>التاريخ:</strong> {new Date(evaluation.createdAt).toLocaleDateString('ar-EG')}
                        </p>
                      </div>
                      
                      <div className="mb-3">
                        <h6>التقييم:</h6>
                        <p className="text-muted">{evaluation.feedback}</p>
                      </div>
                      
                      {isProfessor && (
                        <div className="d-flex justify-content-end gap-2">
                          <button 
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleEdit(evaluation)}
                          >
                            <FaEdit className="me-1" />
                            تعديل
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(evaluation._id)}
                            disabled={loading}
                          >
                            <FaTrash className="me-1" />
                            حذف
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
