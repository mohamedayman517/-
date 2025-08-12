const express = require('express');
const Evaluation = require('../models/Evaluation');
const Course = require('../models/Course');
const jwt = require('jsonwebtoken');
const router = express.Router();

// Authentication middleware
function auth(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ msg: "No token provided" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "devsecret");
    next();
  } catch (err) {
    res.status(401).json({ msg: "Invalid token" });
  }
}

// Get all evaluations with filtering
router.get('/', auth, async (req, res) => {
  try {
    const { studentId, courseId, professorId } = req.query;
    const filter = {};
    
    // Students can only see their own evaluations
    if (req.user.role === 'student') {
      filter.student = req.user.id;
    } else if (studentId) {
      filter.student = studentId;
    }
    
    // Filter by course if provided
    if (courseId) filter.course = courseId;
    
    // Professors can only see evaluations for their courses
    if (req.user.role === 'professor') {
      const professorCourses = await Course.find({ professor: req.user.id }).select('_id');
      filter.course = { $in: professorCourses.map(c => c._id) };
    } else if (professorId) {
      const professorCourses = await Course.find({ professor: professorId }).select('_id');
      filter.course = { $in: professorCourses.map(c => c._id) };
    }

    const evaluations = await Evaluation.find(filter)
      .populate('student', 'name email')
      .populate('course', 'title')
      .populate('professor', 'name')
      .sort({ createdAt: -1 });
      
    res.json(evaluations);
  } catch (err) {
    console.error('Error fetching evaluations:', err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// Create new evaluation (professors only)
router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'professor') {
    return res.status(403).json({ msg: 'Only professors can create evaluations' });
  }
  
  try {
    const { student, course, grade, feedback } = req.body;
    
    // Validate input
    if (!student || !course || grade === undefined || !feedback) {
      return res.status(400).json({ msg: 'Missing required fields' });
    }
    
    // Check if evaluation already exists for this student and course
    const existing = await Evaluation.findOne({ student, course });
    if (existing) {
      return res.status(400).json({ 
        msg: 'Evaluation already exists for this student and course',
        evaluation: existing
      });
    }
    
    // Check if professor teaches this course
    const courseData = await Course.findOne({ _id: course, professor: req.user.id });
    if (!courseData) {
      return res.status(403).json({ msg: 'You can only evaluate students in your courses' });
    }
    
    const evaluation = new Evaluation({ 
      student, 
      course, 
      grade: Number(grade), 
      feedback,
      professor: req.user.id 
    });
    
    await evaluation.save();
    
    // Populate the saved evaluation for response
    const populatedEval = await Evaluation.findById(evaluation._id)
      .populate('student', 'name email')
      .populate('course', 'title')
      .populate('professor', 'name');
      
    res.status(201).json(populatedEval);
  } catch (err) {
    console.error('Error creating evaluation:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ 
        msg: 'Validation error', 
        errors: Object.values(err.errors).map(e => e.message) 
      });
    }
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// Get evaluation by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id)
      .populate('student', 'name email')
      .populate('course', 'title')
      .populate('professor', 'name');
      
    if (!evaluation) {
      return res.status(404).json({ msg: 'Evaluation not found' });
    }
    
    // Authorization check
    if (req.user.role === 'student' && evaluation.student._id.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized to view this evaluation' });
    }
    
    if (req.user.role === 'professor' && evaluation.professor._id.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized to view this evaluation' });
    }
    
    res.json(evaluation);
  } catch (err) {
    console.error('Error fetching evaluation:', err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// Update evaluation (professors only)
router.put('/:id', auth, async (req, res) => {
  if (req.user.role !== 'professor') {
    return res.status(403).json({ msg: 'Only professors can update evaluations' });
  }
  
  try {
    const { grade, feedback } = req.body;
    
    // Find the evaluation first to check ownership
    const existingEval = await Evaluation.findById(req.params.id);
    if (!existingEval) {
      return res.status(404).json({ msg: 'Evaluation not found' });
    }
    
    // Check if the professor owns this evaluation
    if (existingEval.professor.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized to update this evaluation' });
    }
    
    const evaluation = await Evaluation.findByIdAndUpdate(
      req.params.id,
      { 
        grade: Number(grade), 
        feedback,
        updatedAt: Date.now() 
      },
      { new: true, runValidators: true }
    )
    .populate('student', 'name email')
    .populate('course', 'title')
    .populate('professor', 'name');
    
    if (!evaluation) {
      return res.status(404).json({ msg: 'Evaluation not found' });
    }
    
    res.json(evaluation);
  } catch (err) {
    console.error('Error updating evaluation:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ 
        msg: 'Validation error', 
        errors: Object.values(err.errors).map(e => e.message) 
      });
    }
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// Delete evaluation (professors only)
router.delete('/:id', auth, async (req, res) => {
  if (req.user.role !== 'professor') {
    return res.status(403).json({ msg: 'Only professors can delete evaluations' });
  }
  
  try {
    // Find the evaluation first to check ownership
    const evaluation = await Evaluation.findById(req.params.id);
    if (!evaluation) {
      return res.status(404).json({ msg: 'Evaluation not found' });
    }
    
    // Check if the professor owns this evaluation
    if (evaluation.professor.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized to delete this evaluation' });
    }
    
    await Evaluation.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Evaluation deleted successfully' });
  } catch (err) {
    console.error('Error deleting evaluation:', err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

module.exports = router;
