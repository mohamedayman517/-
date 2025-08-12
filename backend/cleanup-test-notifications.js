const mongoose = require("mongoose");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(
  process.env.MONGODB_URI || "mongodb://localhost:27017/courses",
  {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  }
);

const Notification = require("./src/models/Notification");
const Course = require("./src/models/Course");
const User = require("./src/models/User");
const Booking = require("./src/models/Booking");

async function cleanupTestData() {
  try {
    console.log("🧹 بدء تنظيف البيانات التجريبية...");

    // حذف الإشعارات التي تحتوي على "اختبار" أو "جيولوجيا"
    const deletedNotifications = await Notification.deleteMany({
      $or: [
        { message: { $regex: "اختبار", $options: "i" } },
        { message: { $regex: "جيولوجيا", $options: "i" } },
        { title: { $regex: "اختبار", $options: "i" } },
        { title: { $regex: "جيولوجيا", $options: "i" } },
      ],
    });

    console.log(`✅ تم حذف ${deletedNotifications.deletedCount} إشعار تجريبي`);

    // حذف الكورسات التجريبية
    const deletedCourses = await Course.deleteMany({
      $or: [
        { title: { $regex: "اختبار", $options: "i" } },
        { title: { $regex: "جيولوجيا", $options: "i" } },
      ],
    });

    console.log(`✅ تم حذف ${deletedCourses.deletedCount} كورس تجريبي`);

    // حذف المستخدمين التجريبيين
    const deletedUsers = await User.deleteMany({
      $or: [
        { name: { $regex: "أحمد محمد", $options: "i" } },
        { name: { $regex: "Professor", $options: "i" } },
        { email: { $regex: "test", $options: "i" } },
      ],
    });

    console.log(`✅ تم حذف ${deletedUsers.deletedCount} مستخدم تجريبي`);

    // حذف الحجوزات التجريبية
    const deletedBookings = await Booking.deleteMany({});
    console.log(`✅ تم حذف ${deletedBookings.deletedCount} حجز تجريبي`);

    console.log("🎉 تم تنظيف البيانات التجريبية بنجاح!");
  } catch (error) {
    console.error("❌ خطأ في تنظيف البيانات:", error);
  } finally {
    mongoose.connection.close();
  }
}

cleanupTestData();
