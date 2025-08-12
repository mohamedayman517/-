const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/courses', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const User = require('./src/models/User');

async function listAllUsers() {
  try {
    console.log('👥 قائمة جميع المستخدمين في النظام:');
    console.log('=' .repeat(50));

    const users = await User.find({}).select('name email role createdAt');
    
    if (users.length === 0) {
      console.log('❌ لا يوجد مستخدمين في النظام');
    } else {
      users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.role === 'professor' ? '👨‍🏫' : '👨‍🎓'} ${user.name}`);
        console.log(`   📧 ${user.email}`);
        console.log(`   🎭 ${user.role}`);
        console.log(`   📅 ${user.createdAt.toLocaleDateString('ar-EG')}`);
        console.log('   ' + '-'.repeat(30));
      });
      
      const professors = users.filter(u => u.role === 'professor');
      const students = users.filter(u => u.role === 'student');
      
      console.log('\n📊 الإحصائيات:');
      console.log(`👨‍🏫 الأساتذة: ${professors.length}`);
      console.log(`👨‍🎓 الطلاب: ${students.length}`);
      console.log(`👥 المجموع: ${users.length}`);
    }

  } catch (error) {
    console.error('❌ خطأ:', error);
  } finally {
    mongoose.connection.close();
  }
}

listAllUsers();
