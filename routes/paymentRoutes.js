const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, getTutorSummary } = require('../controllers/paymentController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/create-order', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.get('/tutor-summary', protect, getTutorSummary);

module.exports = router;