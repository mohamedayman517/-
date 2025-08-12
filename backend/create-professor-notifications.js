const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/courses', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const Notification = require('./src/models/Notification');
const User = require('./src/models/User');

async function createProfessorNotifications() {
  try {
    console.log('🔔 إنشاء إشعارات للأستاذ...');

    // البحث عن الأستاذ
    const professor = await User.findOne({ email: 'professor@site.com' });
    if (!professor) {
      console.log('❌ الأستاذ غير موجود');
      return;
    }

    // حذف الإشعارات القديمة للأستاذ
    await Notification.deleteMany({ userId: professor._id });

    // إنشاء إشعارات متنوعة للأستاذ
    const notifications = [
      {
        userId: professor._id,
        type: 'student_registration',
        title: 'طالب جديد سجل في الدورة',
        message: 'انضم طالب جديد إلى دورة الرياضيات المتقدمة'
      },
      {
        userId: professor._id,
        type: 'exam_submission',
        title: 'تسليم امتحان جديد',
        message: 'قام أحمد محمد بتسليم امتحان الفيزياء'
      },
      {
        userId: professor._id,
        type: 'booking_request',
        title: 'طلب حجز جديد',
        message: 'طلب حجز جديد من سارة أحمد لدورة الكيمياء'
      },
      {
        userId: professor._id,
        type: 'performance_alert',
        title: 'تنبيه أداء',
        message: 'انخفض معدل إكمال الطلاب في دورة البرمجة إلى 65%'
      },
      {
        userId: professor._id,
        type: 'course_activity',
        title: 'نشاط الدورة',
        message: 'تم الوصول إلى 80% من محتوى دورة اللغة الإنجليزية من قبل 15 طالب'
      },
      {
        userId: professor._id,
        type: 'financial_update',
        title: 'تحديث مالي',
        message: 'تم استلام دفعة جديدة بقيمة 5000 ريال من رسوم الدورات'
      },
      {
        userId: professor._id,
        type: 'upcoming_event',
        title: 'حدث قادم',
        message: 'اجتماع أعضاء هيئة التدريس غداً الساعة 2 ظهراً'
      },
      {
        userId: professor._id,
        type: 'student_feedback',
        title: 'ملاحظات من الطلاب',
        message: 'تلقيت تقييماً إيجابياً جديداً من طالب في دورة التاريخ'
      },
      {
        userId: professor._id,
        type: 'technical_alert',
        title: 'تنبيه تقني',
        message: 'تم تحديث نظام إدارة التعلم بنجاح'
      }
    ];

    // إنشاء الإشعارات
    for (const notificationData of notifications) {
      const notification = new Notification(notificationData);
      await notification.save();
    }

    console.log(`✅ تم إنشاء ${notifications.length} إشعار للأستاذ`);
    console.log('🎉 تم إنشاء إشعارات الأستاذ بنجاح!');

  } catch (error) {
    console.error('❌ خطأ في إنشاء الإشعارات:', error);
  } finally {
    mongoose.connection.close();
  }
}

createProfessorNotifications();
