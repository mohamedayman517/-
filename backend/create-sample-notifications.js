const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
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
const User = require("./src/models/User");

async function createSampleNotifications() {
  try {
    console.log("🔔 إنشاء إشعارات تجريبية...");

    // البحث عن مستخدم موجود أو إنشاء واحد جديد
    let user = await User.findOne({ email: "student@example.com" });
    if (!user) {
      const hashedPassword = await bcrypt.hash("password123", 10);
      user = new User({
        name: "طالب تجريبي",
        email: "student@example.com",
        password: hashedPassword,
        role: "student",
      });
      await user.save();
      console.log("✅ تم إنشاء مستخدم تجريبي");
    }

    // إنشاء إشعارات متنوعة
    const notifications = [
      {
        userId: user._id,
        type: "new_course",
        title: "كورس جديد متاح",
        message: "تم إضافة كورس الرياضيات المتقدمة. سجل الآن!",
      },
      {
        userId: user._id,
        type: "booking",
        title: "تم قبول طلب التسجيل",
        message: "تم قبول طلب تسجيلك في كورس الفيزياء",
      },
      {
        userId: user._id,
        type: "exam",
        title: "امتحان قادم",
        message: "امتحان الكيمياء سيكون يوم الأحد القادم الساعة 10 صباحاً",
      },
      {
        userId: user._id,
        type: "grade",
        title: "نتيجة الامتحان",
        message: "تم رفع نتيجة امتحان البرمجة. درجتك: 85/100",
      },
      {
        userId: user._id,
        type: "new_course",
        title: "كورس اللغة الإنجليزية",
        message: "كورس جديد في اللغة الإنجليزية للمبتدئين",
      },
    ];

    // حذف الإشعارات القديمة
    await Notification.deleteMany({ userId: user._id });

    // إنشاء الإشعارات الجديدة
    for (const notificationData of notifications) {
      const notification = new Notification(notificationData);
      await notification.save();
    }

    console.log(`✅ تم إنشاء ${notifications.length} إشعار تجريبي`);
    console.log("🎉 تم إنشاء الإشعارات التجريبية بنجاح!");
  } catch (error) {
    console.error("❌ خطأ في إنشاء الإشعارات:", error);
  } finally {
    mongoose.connection.close();
  }
}

createSampleNotifications();
