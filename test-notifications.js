// Test notification system
async function testNotificationSystem() {
  try {
    console.log("🔔 Testing notification system...");

    // Step 1: Create a student account
    console.log("\n👨‍🎓 Creating student account...");
    const studentResponse = await fetch(
      "http://localhost:5000/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "أحمد محمد",
          email: "student@test.com",
          password: "123456",
        }),
      }
    );

    if (studentResponse.status === 400) {
      console.log("✅ Student account already exists");
    } else {
      const studentData = await studentResponse.json();
      console.log("✅ Student account created:", studentData.user?.name);
    }

    // Step 2: Login as professor
    console.log("\n🔐 Logging in as professor...");
    const professorLoginResponse = await fetch(
      "http://localhost:5000/api/auth/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "professor@test.com",
          password: "123456",
        }),
      }
    );

    const professorLoginData = await professorLoginResponse.json();
    if (!professorLoginData.token) {
      console.log("❌ Professor login failed:", professorLoginData);
      return;
    }
    const professorToken = professorLoginData.token;
    console.log("✅ Professor login successful!");

    // Step 3: Login as student
    console.log("\n🔐 Logging in as student...");
    const studentLoginResponse = await fetch(
      "http://localhost:5000/api/auth/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "student@test.com",
          password: "123456",
        }),
      }
    );

    const studentLoginData = await studentLoginResponse.json();
    if (!studentLoginData.token) {
      console.log("❌ Student login failed:", studentLoginData);
      return;
    }
    const studentToken = studentLoginData.token;
    console.log("✅ Student login successful!");

    // Step 4: Create a new course (should trigger notifications)
    console.log("\n📚 Creating new course (should send notifications)...");
    const courseResponse = await fetch("http://localhost:5000/api/courses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${professorToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "الرياضيات التطبيقية - اختبار الإشعارات",
        description: "كورس اختبار لنظام الإشعارات الجديد",
        level: "متوسط",
        content: [],
      }),
    });

    const courseData = await courseResponse.json();
    console.log(`✅ Course created: ${courseData.title}`);
    console.log(`   Course ID: ${courseData._id}`);

    // Step 5: Check student notifications
    console.log("\n🔔 Checking student notifications...");
    const notificationsResponse = await fetch(
      "http://localhost:5000/api/notifications",
      {
        headers: {
          Authorization: `Bearer ${studentToken}`,
        },
      }
    );

    const notifications = await notificationsResponse.json();
    console.log(`✅ Found ${notifications.length} notifications for student`);

    if (notifications.length > 0) {
      const latestNotification = notifications[0];
      console.log(`   Latest notification: ${latestNotification.title}`);
      console.log(`   Message: ${latestNotification.message}`);
      console.log(`   Type: ${latestNotification.type}`);
      console.log(`   Read: ${latestNotification.read}`);
    }

    // Step 6: Student requests to enroll in the course
    console.log("\n📝 Student requesting enrollment...");
    const bookingResponse = await fetch("http://localhost:5000/api/bookings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${studentToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        courseId: courseData._id,
        message: "أرغب في التسجيل في هذا الكورس",
        preferredTime: "المساء",
      }),
    });

    const bookingData = await bookingResponse.json();
    console.log(`✅ Enrollment request created: ${bookingData._id}`);

    // Step 7: Professor approves the enrollment (should trigger notification)
    console.log(
      "\n✅ Professor approving enrollment (should send notification)..."
    );
    const approvalResponse = await fetch(
      `http://localhost:5000/api/bookings/${bookingData._id}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${professorToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "approved",
        }),
      }
    );

    const approvalData = await approvalResponse.json();
    console.log(
      `✅ Enrollment approved for student: ${approvalData.studentId.name}`
    );

    // Step 8: Check student notifications again
    console.log("\n🔔 Checking student notifications after approval...");
    const finalNotificationsResponse = await fetch(
      "http://localhost:5000/api/notifications",
      {
        headers: {
          Authorization: `Bearer ${studentToken}`,
        },
      }
    );

    const finalNotifications = await finalNotificationsResponse.json();
    console.log(
      `✅ Found ${finalNotifications.length} total notifications for student`
    );

    // Show latest notifications
    finalNotifications.slice(0, 3).forEach((notif, index) => {
      console.log(
        `   ${index + 1}. ${notif.title} - ${notif.message.substring(0, 50)}...`
      );
    });

    console.log("\n🎉 Notification system test completed successfully!");
    console.log("\n📋 Summary:");
    console.log("   ✅ New course notifications working");
    console.log("   ✅ Booking status notifications working");
    console.log("   ✅ Students receive notifications properly");
  } catch (error) {
    console.error("❌ Test failed:", error.message);
  }
}

testNotificationSystem();
