const express = require('express');
const User = require('../models/User');
const Course = require('../models/Course');
const Booking = require('../models/Booking');
const Exam = require('../models/Exam');
const Notification = require('../models/Notification');
const Evaluation = require('../models/Evaluation');
const router = express.Router();

// Student dashboard
router.get('/student/dashboard', async (req, res) => {
  try {
    const coursesCount = await Course.countDocuments();
    const bookingsCount = await Booking.countDocuments();
    const examsCount = await Exam.countDocuments();
    const notificationsCount = await Notification.countDocuments();
    const evaluationsCount = await Evaluation.countDocuments();

    res.json({
      coursesCount,
      bookingsCount,
      examsCount,
      notificationsCount,
      evaluationsCount
    });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', err });
  }
});

// Professor dashboard
router.get('/professor/dashboard', async (req, res) => {
  try {
    const coursesCount = await Course.countDocuments();
    const studentsCount = await User.countDocuments({ role: 'student' });
    const bookingsCount = await Booking.countDocuments();
    const examsCount = await Exam.countDocuments();
    const notificationsCount = await Notification.countDocuments();
    const evaluationsCount = await Evaluation.countDocuments();

    res.json({
      coursesCount,
      studentsCount,
      bookingsCount,
      examsCount,
      notificationsCount,
      evaluationsCount
    });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', err });
  }
});

module.exports = router;
