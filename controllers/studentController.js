const StudentProfile = require('../models/StudentProfile');

// GET /api/students/profile
const getStudentProfile = async (req, res) => {
  try {
    let profile = await StudentProfile.findOne({ user: req.user._id })
      .populate('user', 'name email profileImage');

    if (!profile) {
      profile = await StudentProfile.create({
        user: req.user._id,
        interests: [],
        learningGoals: ""
      });
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/students/profile
const updateStudentProfile = async (req, res) => {
    try {
        const profile = await StudentProfile.findOne({ user: req.user._id });

        if (profile) {
            profile.interests = req.body.interests || profile.interests;
            profile.learningGoals = req.body.learningGoals || profile.learningGoals;

            const updatedProfile = await profile.save();
            res.json(updatedProfile);
        } else {
            res.status(404).json({ message: 'Student profile not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getStudentProfile, updateStudentProfile };