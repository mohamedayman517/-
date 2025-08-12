const Notification = require('../models/Notification');
const User = require('../models/User');

/**
 * Send notification to teacher about new student registration in their course
 * @param {string} teacherId - ID of the teacher to notify
 * @param {string} studentId - ID of the new student
 * @param {string} courseId - ID of the course
 * @param {string} courseTitle - Title of the course
 */
async function notifyNewStudentRegistration(teacherId, studentId, courseId, courseTitle) {
  try {
    const student = await User.findById(studentId).select('name');
    const notification = new Notification({
      userId: teacherId,
      type: 'student_registration',
      title: 'تسجيل طالب جديد',
      message: `طالب جديد ${student?.name || 'طالب'} مسجل في دورة ${courseTitle}`,
      courseId,
      studentId,
      priority: 'medium'
    });
    await notification.save();
  } catch (error) {
    console.error('Error in notifyNewStudentRegistration:', error);
  }
}

/**
 * Notify teacher about new exam submission
 * @param {string} teacherId - ID of the teacher to notify
 * @param {string} studentId - ID of the student who submitted
 * @param {string} examId - ID of the exam
 * @param {string} examTitle - Title of the exam
 * @param {number} submissionCount - Number of total submissions
 */
async function notifyExamSubmission(teacherId, studentId, examId, examTitle, submissionCount) {
  try {
    const student = await User.findById(studentId).select('name');
    const notification = new Notification({
      userId: teacherId,
      type: 'exam_submission',
      title: 'تسليم امتحان جديد',
      message: `تم تسليم امتحان ${examTitle} من قبل ${student?.name || 'طالب'}`,
      examId,
      studentId,
      metadata: { count: submissionCount },
      priority: 'high',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Expires in 7 days
    });
    await notification.save();
  } catch (error) {
    console.error('Error in notifyExamSubmission:', error);
  }
}

/**
 * Notify teacher about new booking request
 * @param {string} teacherId - ID of the teacher
 * @param {string} studentId - ID of the student requesting
 * @param {string} courseId - ID of the course
 * @param {string} courseTitle - Title of the course
 */
async function notifyBookingRequest(teacherId, studentId, courseId, courseTitle) {
  try {
    const student = await User.findById(studentId).select('name');
    const notification = new Notification({
      userId: teacherId,
      type: 'booking_request',
      title: 'طلب حجز جديد',
      message: `طلب حجز جديد من ${student?.name || 'طالب'} لدورة ${courseTitle}`,
      courseId,
      studentId,
      priority: 'high',
      expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // Expires in 3 days
    });
    await notification.save();
  } catch (error) {
    console.error('Error in notifyBookingRequest:', error);
  }
}

/**
 * Send performance alert to teacher about a student
 * @param {string} teacherId - ID of the teacher
 * @param {string} studentId - ID of the student
 * @param {string} courseId - ID of the course
 * @param {string} courseTitle - Title of the course
 * @param {string} trend - Performance trend (improving/declining)
 * @param {number} percentage - Percentage change
 */
async function sendPerformanceAlert(teacherId, studentId, courseId, courseTitle, trend, percentage) {
  try {
    const student = await User.findById(studentId).select('name');
    const trendText = trend === 'improving' ? 'تحسن' : 'انخفاض';
    const notification = new Notification({
      userId: teacherId,
      type: 'performance_alert',
      title: `تنبيه أداء ${trend === 'improving' ? 'إيجابي' : 'سلبي'}`,
      message: `${trendText} في أداء ${student?.name || 'الطالب'} في دورة ${courseTitle} بنسبة ${percentage}%`,
      courseId,
      studentId,
      metadata: { percentage, status: trend },
      priority: trend === 'declining' ? 'high' : 'medium'
    });
    await notification.save();
  } catch (error) {
    console.error('Error in sendPerformanceAlert:', error);
  }
}

/**
 * Notify teacher about course activity
 * @param {string} teacherId - ID of the teacher
 * @param {string} courseId - ID of the course
 * @param {string} courseTitle - Title of the course
 * @param {number} completionRate - Course completion rate
 * @param {number} activeStudents - Number of active students
 */
async function notifyCourseActivity(teacherId, courseId, courseTitle, completionRate, activeStudents) {
  try {
    const notification = new Notification({
      userId: teacherId,
      type: 'course_activity',
      title: 'نشاط الدورة',
      message: `تم الوصول إلى ${completionRate}% من محتوى دورة ${courseTitle} من قبل ${activeStudents} طالب`,
      courseId,
      metadata: { percentage: completionRate, count: activeStudents },
      priority: 'low'
    });
    await notification.save();
  } catch (error) {
    console.error('Error in notifyCourseActivity:', error);
  }
}

/**
 * Send system reminder to teacher
 * @param {string} teacherId - ID of the teacher
 * @param {string} message - Reminder message
 * @param {string} [priority='medium'] - Priority level
 * @param {Date} [dueDate] - Optional due date
 */
async function sendSystemReminder(teacherId, message, priority = 'medium', dueDate) {
  try {
    const notification = new Notification({
      userId: teacherId,
      type: 'system_reminder',
      title: 'تذكير',
      message,
      priority,
      expiresAt: dueDate || new Date(Date.now() + 24 * 60 * 60 * 1000) // Default: expires in 24h
    });
    await notification.save();
  } catch (error) {
    console.error('Error in sendSystemReminder:', error);
  }
}

/**
 * Notify teacher about financial update
 * @param {string} teacherId - ID of the teacher
 * @param {number} amount - Transaction amount
 * @param {string} description - Transaction description
 * @param {string} [status='completed'] - Transaction status
 */
async function notifyFinancialUpdate(teacherId, amount, description, status = 'completed') {
  try {
    const notification = new Notification({
      userId: teacherId,
      type: 'financial_update',
      title: 'تحديث مالي',
      message: description,
      metadata: { 
        amount,
        status,
        currency: 'EGP' // Default currency
      },
      priority: status === 'failed' ? 'high' : 'medium'
    });
    await notification.save();
  } catch (error) {
    console.error('Error in notifyFinancialUpdate:', error);
  }
}

/**
 * Notify teacher about upcoming event
 * @param {string} teacherId - ID of the teacher
 * @param {string} eventTitle - Title of the event
 * @param {Date} eventDate - Date of the event
 * @param {string} [eventType='event'] - Type of event
 */
async function notifyUpcomingEvent(teacherId, eventTitle, eventDate, eventType = 'event') {
  try {
    const notification = new Notification({
      userId: teacherId,
      type: 'upcoming_event',
      title: 'حدث قادم',
      message: `الحدث القادم: ${eventTitle}`,
      metadata: {
        eventDate,
        eventType
      },
      priority: 'high',
      expiresAt: eventDate
    });
    await notification.save();
  } catch (error) {
    console.error('Error in notifyUpcomingEvent:', error);
  }
}

/**
 * Notify teacher about student feedback
 * @param {string} teacherId - ID of the teacher
 * @param {string} studentId - ID of the student
 * @param {string} courseId - ID of the course
 * @param {string} feedback - Feedback content
 * @param {number} [rating] - Optional rating
 */
async function notifyStudentFeedback(teacherId, studentId, courseId, feedback, rating) {
  try {
    const student = await User.findById(studentId).select('name');
    const notification = new Notification({
      userId: teacherId,
      type: 'student_feedback',
      title: 'ملاحظات جديدة من الطالب',
      message: `ملاحظات من ${student?.name || 'طالب'} حول الدورة`,
      courseId,
      studentId,
      metadata: {
        feedback,
        rating,
        date: new Date()
      },
      priority: 'medium'
    });
    await notification.save();
  } catch (error) {
    console.error('Error in notifyStudentFeedback:', error);
  }
}

/**
 * Send technical alert to teacher
 * @param {string} teacherId - ID of the teacher
 * @param {string} title - Alert title
 * @param {string} message - Alert message
 * @param {string} [priority='medium'] - Alert priority
 * @param {string} [component] - Affected component
 */
async function sendTechnicalAlert(teacherId, title, message, priority = 'medium', component) {
  try {
    const notification = new Notification({
      userId: teacherId,
      type: 'technical_alert',
      title: `تنبيه تقني: ${title}`,
      message,
      metadata: {
        component,
        timestamp: new Date()
      },
      priority,
      expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // Expires in 3 days
    });
    await notification.save();
  } catch (error) {
    console.error('Error in sendTechnicalAlert:', error);
  }
}

module.exports = {
  notifyNewStudentRegistration,
  notifyExamSubmission,
  notifyBookingRequest,
  sendPerformanceAlert,
  notifyCourseActivity,
  sendSystemReminder,
  notifyFinancialUpdate,
  notifyUpcomingEvent,
  notifyStudentFeedback,
  sendTechnicalAlert
};
