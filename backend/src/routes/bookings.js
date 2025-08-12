const express = require("express");
const Booking = require("../models/Booking");
const Course = require("../models/Course");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { notifyBookingStatusChange } = require("../utils/notificationUtils");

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

// Student: request booking (enroll in course)
router.post("/", auth, async (req, res) => {
  if (req.user.role !== "student")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const { courseId, message, preferredTime } = req.body;
    if (!courseId)
      return res.status(400).json({ msg: "Course ID is required" });

    const existing = await Booking.findOne({
      studentId: req.user.id,
      courseId,
    });
    if (existing) return res.status(400).json({ msg: "Already requested" });

    const booking = new Booking({
      studentId: req.user.id,
      courseId,
      message: message || "",
      preferredTime: preferredTime || "",
      status: "pending",
    });
    await booking.save();

    // Populate the booking with course and student info before returning
    const populatedBooking = await Booking.findById(booking._id)
      .populate("courseId", "title")
      .populate("studentId", "name email");

    res.status(201).json(populatedBooking);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Professor: view all bookings (optionally filter by status)
router.get("/", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const bookings = await Booking.find(filter)
      .populate("studentId", "name email")
      .populate("courseId", "title");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Professor: update booking status (accept/reject)
router.put("/:bookingId", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const { status } = req.body;
    if (!["approved", "rejected", "pending"].includes(status))
      return res.status(400).json({ msg: "Invalid status" });

    const booking = await Booking.findByIdAndUpdate(
      req.params.bookingId,
      { status },
      { new: true }
    )
      .populate("courseId", "title")
      .populate("studentId", "name email");

    if (!booking) return res.status(404).json({ msg: "Booking not found" });

    // If approved, add student to course.students
    if (status === "approved") {
      await Course.findByIdAndUpdate(booking.courseId, {
        $addToSet: { students: booking.studentId },
      });
    }

    // Send notification to student about booking status change
    try {
      await notifyBookingStatusChange(
        booking.studentId._id,
        booking.courseId.title,
        status,
        booking.courseId._id
      );
      console.log(
        `✅ Booking notification sent to student: ${booking.studentId.name}`
      );
    } catch (notifErr) {
      console.error("Error sending booking notification:", notifErr);
      // Continue without failing the request if notification fails
    }

    res.json(booking);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Student: view own bookings
router.get("/my", auth, async (req, res) => {
  if (req.user.role !== "student")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const bookings = await Booking.find({ studentId: req.user.id }).populate(
      "courseId",
      "title"
    );
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

module.exports = router;
