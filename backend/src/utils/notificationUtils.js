const Notification = require("../models/Notification");
const User = require("../models/User");
const Booking = require("../models/Booking");

/**
 * Send notification to all students who have enrolled in any course
 * @param {string} courseId - The ID of the new course
 * @param {string} courseTitle - The title of the new course
 * @param {string} professorName - The name of the professor who created the course
 */
async function notifyStudentsOfNewCourse(courseId, courseTitle, professorName) {
  try {
    // Get all students who have approved bookings (enrolled students)
    const enrolledBookings = await Booking.find({
      status: "approved",
    }).populate("studentId", "_id name email");

    // Get unique student IDs from enrolled bookings
    const uniqueStudentIds = [
      ...new Set(
        enrolledBookings.map((booking) => booking.studentId._id.toString())
      ),
    ];
    const studentIds = uniqueStudentIds;

    // If no enrolled students, get all students
    let allStudentIds = studentIds;
    if (studentIds.length === 0) {
      const allStudents = await User.find({ role: "student" }, "_id");
      allStudentIds = allStudents.map((student) => student._id);
    }

    // Create notifications for all students
    const notifications = allStudentIds.map((studentId) => ({
      userId: studentId,
      type: "new_course",
      title: "كورس جديد متاح!",
      message: `تم إضافة كورس جديد: "${courseTitle}" من الأستاذ ${professorName}. يمكنك الآن التسجيل فيه!`,
      courseId: courseId,
    }));

    // Insert all notifications at once
    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
      console.log(
        `✅ Sent ${notifications.length} notifications for new course: ${courseTitle}`
      );
    }

    return notifications.length;
  } catch (error) {
    console.error("❌ Error sending course notifications:", error);
    throw error;
  }
}

/**
 * Send notification to a specific student
 * @param {string} studentId - The ID of the student
 * @param {string} type - Type of notification
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {string} courseId - Optional course ID
 */
async function sendNotificationToStudent(
  studentId,
  type,
  title,
  message,
  courseId = null
) {
  try {
    const notification = new Notification({
      userId: studentId,
      type,
      title,
      message,
      courseId,
    });

    await notification.save();
    console.log(`✅ Notification sent to student ${studentId}: ${title}`);
    return notification;
  } catch (error) {
    console.error("❌ Error sending notification:", error);
    throw error;
  }
}

/**
 * Send notification when booking status changes
 * @param {string} studentId - The ID of the student
 * @param {string} courseTitle - The title of the course
 * @param {string} status - The new booking status
 * @param {string} courseId - The course ID
 */
async function notifyBookingStatusChange(
  studentId,
  courseTitle,
  status,
  courseId
) {
  try {
    let title, message;

    switch (status) {
      case "approved":
        title = "تم قبول طلب التسجيل!";
        message = `تم قبول طلب تسجيلك في كورس "${courseTitle}". يمكنك الآن الوصول إلى محتوى الكورس.`;
        break;
      case "rejected":
        title = "تم رفض طلب التسجيل";
        message = `تم رفض طلب تسجيلك في كورس "${courseTitle}". يمكنك المحاولة مرة أخرى أو التواصل مع الأستاذ.`;
        break;
      default:
        return;
    }

    await sendNotificationToStudent(
      studentId,
      "booking",
      title,
      message,
      courseId
    );
  } catch (error) {
    console.error("❌ Error sending booking notification:", error);
    throw error;
  }
}

/**
 * Send notification when new exam is created
 * @param {string} courseId - The ID of the course
 * @param {string} examTitle - The title of the exam
 * @param {string} courseTitle - The title of the course
 */
async function notifyStudentsOfNewExam(courseId, examTitle, courseTitle) {
  try {
    // Get all students enrolled in this specific course
    const enrolledBookings = await Booking.find({
      courseId: courseId,
      status: "approved",
    }).populate("studentId", "_id");

    const studentIds = enrolledBookings.map((booking) => booking.studentId._id);

    if (studentIds.length === 0) {
      console.log("No enrolled students found for this course");
      return 0;
    }

    // Create notifications for enrolled students
    const notifications = studentIds.map((studentId) => ({
      userId: studentId,
      type: "exam",
      title: "امتحان جديد متاح!",
      message: `تم إضافة امتحان جديد: "${examTitle}" في كورس "${courseTitle}". يمكنك الآن أداء الامتحان.`,
      courseId: courseId,
    }));

    await Notification.insertMany(notifications);
    console.log(
      `✅ Sent ${notifications.length} exam notifications for: ${examTitle}`
    );
    return notifications.length;
  } catch (error) {
    console.error("❌ Error sending exam notifications:", error);
    throw error;
  }
}

module.exports = {
  notifyStudentsOfNewCourse,
  sendNotificationToStudent,
  notifyBookingStatusChange,
  notifyStudentsOfNewExam,
};
