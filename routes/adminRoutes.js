const express = require('express');
const router = express.Router();
const { 
    getAllUsers, 
    updateTutorStatus, 
    getStudentProfile, 
    getTutorProfile,
    getAllLessons,
    getAllBookings 
} = require('../controllers/adminController');

const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// User & Profile Management
router.get('/users', protect, authorize('admin'), getAllUsers);
router.put('/tutor-status/:id', protect, authorize('admin'), updateTutorStatus);
router.get('/student-profile/:id', protect, authorize('admin'), getStudentProfile);
router.get('/tutor-profile/:id', protect, authorize('admin'), getTutorProfile);

// Lessons & Bookings Management
router.get('/lessons', protect, authorize('admin'), getAllLessons);
router.get('/bookings', protect, authorize('admin'), getAllBookings);

module.exports = router;