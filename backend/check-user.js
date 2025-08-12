const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/courses', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const User = require('./src/models/User');

async function checkUser() {
  try {
    console.log('🔍 البحث عن المستخدم...');

    // البحث عن المستخدم
    const user = await User.findOne({ email: 'student@example.com' });
    
    if (!user) {
      console.log('❌ المستخدم غير موجود');
      
      // إنشاء المستخدم
      const hashedPassword = await bcrypt.hash('password123', 10);
      const newUser = new User({
        name: 'طالب تجريبي',
        email: 'student@example.com',
        password: hashedPassword,
        role: 'student'
      });
      await newUser.save();
      console.log('✅ تم إنشاء المستخدم الجديد');
    } else {
      console.log('✅ المستخدم موجود:', {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      });
      
      // اختبار كلمة المرور
      const isMatch = await bcrypt.compare('password123', user.password);
      console.log('🔐 اختبار كلمة المرور:', isMatch ? '✅ صحيحة' : '❌ خاطئة');
      
      if (!isMatch) {
        console.log('🔧 تحديث كلمة المرور...');
        const hashedPassword = await bcrypt.hash('password123', 10);
        user.password = hashedPassword;
        await user.save();
        console.log('✅ تم تحديث كلمة المرور');
      }
    }

  } catch (error) {
    console.error('❌ خطأ:', error);
  } finally {
    mongoose.connection.close();
  }
}

checkUser();
