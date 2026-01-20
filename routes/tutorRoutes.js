const express = require('express');
const router = express.Router();
const { getTutors, updateTutorProfile, getTutorProfile, getTutorById } = require('../controllers/tutorController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.get("/profile/:tutorId", getTutorById);
router.get('/', getTutors);
router.get('/profile', protect, authorize('tutor'), getTutorProfile);
router.put('/profile', protect, authorize('tutor'), updateTutorProfile);

module.exports = router;