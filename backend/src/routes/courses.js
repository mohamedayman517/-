const express = require("express");
const Course = require("../models/Course");
const Booking = require("../models/Booking");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { fetchCourseImage } = require("../utils/imageUtils");
const { notifyStudentsOfNewCourse } = require("../utils/notificationUtils");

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

// Professor: create course
router.post("/", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const { title, description, content, level } = req.body;

    // Create course with basic info first
    const course = new Course({
      title,
      description,
      content,
      level: level || "مبتدئ",
    });

    // Save the course to get its ID
    await course.save();

    // Try to fetch and update with an image in the background
    try {
      const imageUrl = await fetchCourseImage(title);
      if (imageUrl) {
        course.imageUrl = imageUrl;
        await course.save();
      }
    } catch (imgErr) {
      console.error("Error fetching course image:", imgErr);
      // Continue without failing the request if image fetch fails
    }

    // Send notifications to all students about the new course
    try {
      const professor = await User.findById(req.user.id);
      const professorName = professor ? professor.name : "الأستاذ";

      await notifyStudentsOfNewCourse(course._id, course.title, professorName);
      console.log(`✅ Notifications sent for new course: ${course.title}`);
    } catch (notifErr) {
      console.error("Error sending course notifications:", notifErr);
      // Continue without failing the request if notification fails
    }

    res.status(201).json(course);
  } catch (err) {
    console.error("Error creating course:", err);
    res.status(500).json({ msg: "Server error", err: err.message });
  }
});

// Professor: update course
router.put("/:id", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const { title, description, content, level } = req.body;
    const updateData = { title, description, content };

    // Only update level if it's provided
    if (level) {
      updateData.level = level;
    }

    // If title changed, try to update the image
    if (title) {
      try {
        const imageUrl = await fetchCourseImage(title);
        if (imageUrl) {
          updateData.imageUrl = imageUrl;
        }
      } catch (imgErr) {
        console.error("Error updating course image:", imgErr);
        // Continue without failing the request if image fetch fails
      }
    }

    const course = await Course.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!course) return res.status(404).json({ msg: "Not found" });
    res.json(course);
  } catch (err) {
    console.error("Error updating course:", err);
    res.status(500).json({ msg: "Server error", err: err.message });
  }
});

// Professor: refresh course image
router.put("/:id/refresh-image", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });

  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ msg: "Course not found" });

    // Get the title from request body or use the existing title
    const title = req.body.title || course.title;

    // Fetch new image
    const imageUrl = await fetchCourseImage(title);

    // Update course with new image
    course.imageUrl = imageUrl || course.imageUrl;
    await course.save();

    res.json(course);
  } catch (err) {
    console.error("Error refreshing course image:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// Professor: delete course
router.delete("/:id", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ msg: "Not found" });
    res.json({ msg: "Deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Get all courses (public)
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Get single course (public)
router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ msg: "Not found" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

// Professor: get students in course
router.get("/:id/students", auth, async (req, res) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ msg: "Not allowed" });
  try {
    const course = await Course.findById(req.params.id).populate(
      "students",
      "name email"
    );
    if (!course) return res.status(404).json({ msg: "Not found" });
    res.json(course.students);
  } catch (err) {
    res.status(500).json({ msg: "Server error", err });
  }
});

module.exports = router;
