const express = require("express");
const Exam = require("../models/Exam");
const ExamSubmission = require("../models/ExamSubmission");
const Course = require("../models/Course");
const jwt = require("jsonwebtoken");
const { notifyStudentsOfNewExam } = require("../utils/notificationUtils");

const router = express.Router();

// Middleware: authenticate and attach user
function auth(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ msg: "No token" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "devsecret");
    next();
  } catch {
    res.status(401).json({ msg: "Invalid token" });
  }
}

// Get all exams (professors see all, students see only for their approved bookings)
router.get("/", auth, async (req, res) => {
  try {
    if (req.user.role === "professor") {
      // Professors see all exams
      const exams = await Exam.find()
        .populate("courseId", "title")
        .sort({ createdAt: -1 });
      res.json(exams);
    } else if (req.user.role === "student") {
      // Students see only exams for courses they have approved bookings for
      const Booking = require("../models/Booking");

      // Get approved bookings for this student
      const approvedBookings = await Booking.find({
        studentId: req.user.id,
        status: "approved",
      }).select("courseId");

      if (approvedBookings.length === 0) {
        // No approved bookings, no exams to show
        return res.json([]);
      }

      // Extract course IDs from approved bookings
      const approvedCourseIds = approvedBookings.map(
        (booking) => booking.courseId
      );

      // Find exams for those courses
      const exams = await Exam.find({
        $or: [
          { courseId: { $in: approvedCourseIds } },
          { courseId: null }, // General exams not tied to specific courses
        ],
      })
        .populate("courseId", "title")
        .sort({ createdAt: -1 });

      res.json(exams);
    } else {
      res.status(403).json({ msg: "Access denied" });
    }
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Professor: create exam for a course
router.post("/", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const { courseId, title, questions } = req.body;
    const exam = new Exam({ courseId, title, questions });
    await exam.save();

    // Send notifications to students enrolled in this course
    if (courseId) {
      try {
        const course = await Course.findById(courseId);
        const courseTitle = course ? course.title : "الكورس";

        await notifyStudentsOfNewExam(courseId, title, courseTitle);
        console.log(`✅ Exam notifications sent for: ${title}`);
      } catch (notifErr) {
        console.error("Error sending exam notifications:", notifErr);
        // Continue without failing the request if notification fails
      }
    }

    res.status(201).json(exam);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Professor: update exam
router.put("/:id", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const { title, questions } = req.body;
    const exam = await Exam.findByIdAndUpdate(
      req.params.id,
      { title, questions },
      { new: true }
    );
    if (!exam) return res.status(404).json({ msg: "Not found" });
    res.json(exam);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Professor: delete exam
router.delete("/:id", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);
    if (!exam) return res.status(404).json({ msg: "Not found" });
    res.json({ msg: "Deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Get all exams for a course (students and professor)
router.get("/course/:courseId", auth, async (req, res) => {
  try {
    const exams = await Exam.find({ courseId: req.params.courseId });
    res.json(exams);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Get single exam (students and professor)
router.get("/:id", auth, async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ msg: "Not found" });
    res.json(exam);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Student: submit answers to exam
router.post("/:id/submit", auth, async (req, res) => {
  if (req.user.role !== "student")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ msg: "Exam not found" });
    // Check if already submitted
    const existing = await ExamSubmission.findOne({
      examId: exam._id,
      studentId: req.user.id,
    });
    if (existing) return res.status(400).json({ msg: "Already submitted" });
    const { answers } = req.body;
    // Auto-grade
    let grade = 0;
    exam.questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) grade++;
    });
    const submission = new ExamSubmission({
      examId: exam._id,
      studentId: req.user.id,
      answers,
      grade,
    });
    await submission.save();
    res.status(201).json({ grade, submission });
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Professor: view all submissions for an exam
router.get("/:id/submissions", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const submissions = await ExamSubmission.find({
      examId: req.params.id,
    }).populate("studentId", "name email");
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Professor: add/edit feedback for a submission
router.put("/submission/:submissionId/feedback", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const { feedback } = req.body;
    const submission = await ExamSubmission.findByIdAndUpdate(
      req.params.submissionId,
      { feedback },
      { new: true }
    );
    if (!submission) return res.status(404).json({ msg: "Not found" });
    res.json(submission);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Student: view own submissions
router.get("/my", auth, async (req, res) => {
  if (req.user.role !== "student")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const submissions = await ExamSubmission.find({
      studentId: req.user.id,
    }).populate("examId", "title");
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

module.exports = router;
