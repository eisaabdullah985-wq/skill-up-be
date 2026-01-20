const express = require('express');
const router = express.Router();
const { addRecording, getMyRecordings } = require('../controllers/recordingController');
const { protect } = require('../middlewares/authMiddleware');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Set up Multer Storage for Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'lesson_recordings',
    resource_type: 'video',
    allowed_formats: ['mp4', 'mov', 'avi'],
  },
});

const upload = multer({ storage: storage });

// Routes
router.post('/', protect, upload.single('video'), addRecording);
router.get('/my-recordings', protect, getMyRecordings);

module.exports = router;