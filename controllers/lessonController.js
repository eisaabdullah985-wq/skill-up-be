const Lesson = require('../models/Lesson');
const { lessonCreateValidation } = require('../validations/lessonValidation');
const TutorProfile = require('../models/TutorProfile');
const Booking = require('../models/Booking');
const StudentProfile = require('../models/StudentProfile');

// POST /api/lessons
const createLesson = async (req, res) => {
  const tutorProfile = await TutorProfile.findOne({ user: req.user._id });
  if (!tutorProfile) {
    return res.status(400).json({
      message: 'Complete your tutor profile before creating lessons'
    });
  }
  const { error } = lessonCreateValidation(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const { title, description, scheduledAt, duration, price } = req.body;

    const lesson = await Lesson.create({
      title,
      description,
      tutor: req.user._id,
      scheduledAt,
      duration,
      price,
      status: "available" 
    });

      res.status(201).json(lesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/lessons/my-lessons
const getMyLessons = async (req, res) => {
    try {
        const query = req.user.role === 'tutor' ? { tutor: req.user._id } : { student: req.user._id };
        const lessons = await Lesson.find(query)
            .populate('tutor', 'name email')
            .populate('student', 'name email createdAt')
            .populate('review') 
            .sort({ scheduledAt: 1 })
            .lean();

        if (req.user.role === 'tutor') {
          const lessonsWithFullStudentData = await Promise.all(lessons.map(async (lesson) => {
            if (lesson.student) {
              const profile = await StudentProfile.findOne({ user: lesson.student._id })
                .select('learningGoals interests')
                .lean();
              
              if (profile) {
                lesson.student.learningGoals = profile.learningGoals;
                lesson.student.interests = profile.interests;
              }
            }

            if (lesson.status === 'reschedule_requested') {
              const booking = await Booking.findOne({ 
                lesson: lesson._id, 
                status: 'reschedule_requested' 
              }).select('_id');
              lesson.bookingId = booking ? booking._id : null;
            }
            
            return lesson;
          }));
          return res.json(lessonsWithFullStudentData);
        }

      res.json(lessons);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
};

const getAvailableLessons = async (req, res) => {
  try {
    const lessons = await Lesson.find({ status: "available" })
    .populate("tutor", "name _id")
    .sort({ scheduledAt: 1 });

    res.json(lessons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/lessons/:id
const updateLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    if (lesson.tutor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized to edit this lesson" });
    }

    const { title, description, scheduledAt, duration, price, status, student } = req.body;
    
    lesson.title = title || lesson.title;
    lesson.description = description || lesson.description;
    lesson.scheduledAt = scheduledAt || lesson.scheduledAt;
    lesson.duration = duration || lesson.duration;
    lesson.price = price || lesson.price;

    if (status) lesson.status = status;
    if (student === null || student) lesson.student = student;

    const updatedLesson = await lesson.save();
    res.json(updatedLesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const relistLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (lesson.tutor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    lesson.status = 'available';
    lesson.student = null;
    await lesson.save();

    res.json({ message: "Lesson re-listed as available" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/lessons/:id
const deleteLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    if (lesson.tutor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    if (lesson.student && lesson.status === 'scheduled') {
      return res.status(400).json({ 
        message: "Cannot delete a lesson with an active enrollment. Please cancel the booking first." 
      });
    }

    await Lesson.findByIdAndDelete(req.params.id);
    res.json({ message: "Lesson deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createLesson, getMyLessons, getAvailableLessons, updateLesson, relistLesson, deleteLesson };