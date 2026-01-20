const Recording = require('../models/Recording');
const Lesson = require('../models/Lesson');

// @route   POST /api/recordings
const addRecording = async (req, res) => {
    try {
        const { lessonId } = req.body;

        if (!req.file) {
            return res.status(400).json({ message: 'No video file provided' });
        }

        const lesson = await Lesson.findById(lessonId);
        if (!lesson) return res.status(404).json({ message: 'Lesson not found' });

        if (lesson.tutor.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const recording = await Recording.create({
            lesson: lessonId,
            tutor: req.user._id,
            students: [lesson.student],
            videoUrl: req.file.path,    
            publicId: req.file.filename,
        });

        lesson.status = 'completed';
        lesson.recordingUrl = req.file.path;
        await lesson.save();

        res.status(201).json(recording);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @route   GET /api/recordings/my-recordings
const getMyRecordings = async (req, res) => {
    try {
        const recordings = await Recording.find({ students: req.user._id })
            .populate('lesson', 'title scheduledAt')
            .populate('tutor', 'name');
        
        res.json(recordings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { addRecording, getMyRecordings };