const express = require('express');
const router = express.Router();
const { createLesson, getMyLessons, getAvailableLessons, updateLesson, relistLesson, deleteLesson } = require('../controllers/lessonController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.post('/', protect, authorize('tutor'), createLesson);
router.get('/my-lessons', protect, getMyLessons);
router.get("/available", protect, getAvailableLessons);
router.put('/:id', protect, authorize('tutor'), updateLesson);
router.put('/:id/relist', protect, authorize('tutor'), relistLesson);
router.delete('/:id', protect, authorize('tutor'), deleteLesson);

module.exports = router;