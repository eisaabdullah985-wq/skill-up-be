const express = require('express');
const router = express.Router();
const { joinMeeting } = require('../controllers/videoController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/join/:lessonId', protect, joinMeeting);

module.exports = router;