const Lesson = require('../models/Lesson');
const generateJitsiToken = require('../utils/generateJitsiToken');

// @route   GET /api/video/join/:lessonId
const joinMeeting = async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.lessonId);

        if (!lesson) {
            return res.status(404).json({ message: 'Lesson not found' });
        }

        const isTutor = lesson.tutor.toString() === req.user._id.toString();
        const isStudent = lesson.student && lesson.student.toString() === req.user._id.toString();

        if (!isTutor && !isStudent) {
            return res.status(403).json({ message: 'You are not authorized to join this meeting' });
        }

        // Using the lesson ID as the unique room name
        const roomName = `Lesson-${lesson._id}`;
        
        // Generate Jitsi JWT Token (using our utility)
        const token = generateJitsiToken(req.user, roomName);

        res.json({
            roomName,
            token,
            domain: "8x8.vc",
            appId: process.env.JITSI_APP_ID
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { joinMeeting };