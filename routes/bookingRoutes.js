const express = require('express');
const router = express.Router();
const { bookLesson, cancelBooking, getMyBookings, requestReschedule, withdrawReschedule , handleRescheduleResponse, acknowledgeReschedule, getTutorNotifications, clearTutorNotification } = require('../controllers/bookingController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.get('/my', protect, authorize('student'), getMyBookings);
router.post('/', protect, authorize('student'), bookLesson);
router.put('/:id/cancel', protect, cancelBooking);
router.put("/:id/reschedule", protect, authorize('student'), requestReschedule);
router.put("/:id/withdraw-reschedule", protect, authorize('student'), withdrawReschedule);
router.put("/:id/reschedule-response", protect, authorize('tutor'), handleRescheduleResponse);
router.put("/:id/acknowledge", protect, authorize('student'), acknowledgeReschedule);
router.get('/tutor-notifications', protect, authorize('tutor'), getTutorNotifications);
router.put('/:id/clear-notification', protect, authorize('tutor'), clearTutorNotification);

module.exports = router;