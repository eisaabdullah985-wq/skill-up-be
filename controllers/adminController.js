const User = require('../models/User');
const TutorProfile = require('../models/TutorProfile');
const Lesson = require('../models/Lesson'); 
const Booking = require('../models/Booking'); 

// @route   GET /api/admin/users
const getAllUsers = async (req, res) => {
    try {
        // 1. Get all users
        const users = await User.find({}).select('-password').lean();
        
        // 2. Get all tutor profiles to check verification status
        const profiles = await TutorProfile.find({}, 'user isVerified').lean();
        
        // 3. Merge isVerified status into the user objects
        const usersWithStatus = users.map(user => {
            const profile = profiles.find(p => p.user.toString() === user._id.toString());
            return { 
                ...user, 
                isVerified: profile ? profile.isVerified : false 
            };
        });

        res.json(usersWithStatus);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @route   GET /api/admin/lessons
const getAllLessons = async (req, res) => {
    try {
        const lessons = await Lesson.find({})
            .populate('tutor', 'name email')
            .populate('student', 'name email');
        res.json(lessons);
    } catch (error) {
        console.error("Lesson Fetch Error:", error);
        res.status(500).json({ message: "Failed to fetch lessons" });
    }
};

// @route   GET /api/admin/bookings
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({})
            .populate('student', 'name email')
            .populate('tutor', 'name')
            .populate('lesson', 'title price');
        res.json(bookings);
    } catch (error) {
        console.error("Booking Fetch Error:", error);
        res.status(500).json({ message: "Failed to fetch bookings" });
    }
};

const getTutorProfile = async (req, res) => {
    try {
        const profile = await TutorProfile.findOne({ user: req.params.id }).populate('user', 'name email role');
        if (!profile) return res.status(404).json({ message: "Tutor profile dossier not found" });
        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getStudentProfile = async (req, res) => {
    try {
        const student = await User.findById(req.params.id).select('-password');
        if (!student) return res.status(404).json({ message: "Student not found" });
        res.json(student);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateTutorStatus = async (req, res) => {
    try {
        const { isVerified } = req.body;
        const profile = await TutorProfile.findOneAndUpdate(
            { user: req.params.id },
            { isVerified },
            { new: true }
        );
        
        if (!profile) return res.status(404).json({ message: "Tutor profile not found" });
        res.json({ message: "Tutor status updated", profile });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { 
    getAllUsers, 
    updateTutorStatus, 
    getTutorProfile, 
    getStudentProfile,
    getAllLessons,
    getAllBookings 
};