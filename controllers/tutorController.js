const TutorProfile = require('../models/TutorProfile');
const User = require('../models/User');
const Review = require('../models/Review');

// @route   GET /api/tutors
const getTutors = async (req, res) => {
    try {
        const { subject, minPrice, maxPrice, rating } = req.query;
        let query = {};

        if (subject) query.subjects = { $in: [subject] };
        if (minPrice || maxPrice) {
            query.hourlyRate = {};
            if (minPrice) query.hourlyRate.$gte = Number(minPrice);
            if (maxPrice) query.hourlyRate.$lte = Number(maxPrice);
        }
        if (rating) query.rating = { $gte: Number(rating) };

        const tutors = await TutorProfile.find(query).populate('user', 'name profileImage').lean();
        const enrichedTutors = await Promise.all(tutors.map(async (t) => {
            const stats = await Review.aggregate([
                { $match: { tutor: t.user._id } },
                { $group: { _id: null, avg: { $avg: "$rating" }, count: { $count: {} } } }
            ]);
            
            t.averageRating = stats.length > 0 ? stats[0].avg.toFixed(1) : 0;
            t.totalReviews = stats.length > 0 ? stats[0].count : 0;
            return t;
        }));
        res.json(enrichedTutors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @route   PUT /api/tutors/profile
const updateTutorProfile = async (req, res) => {
    try {
        const { bio, subjects, qualifications, experience, hourlyRate, availability } = req.body;

        const profile = await TutorProfile.findOneAndUpdate(
            { user: req.user._id },
            {
                bio,
                subjects,
                qualifications,
                experience,
                hourlyRate,
                availability,
            },
            { new: true, upsert: true }
        );

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @route   GET /api/tutors/profile
const getTutorProfile = async (req, res) => {
  try {
    const profile = await TutorProfile.findOne({ user: req.user._id }).lean();

    if (!profile) {
      return res.status(404).json({ message: 'Tutor profile not found' });
    }
    const stats = await Review.aggregate([
      { $match: { tutor: req.user._id } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $count: {} }
        }
      }
    ]);
    profile.averageRating = stats.length > 0 ? stats[0].averageRating.toFixed(1) : 0;
    profile.totalReviews = stats.length > 0 ? stats[0].totalReviews : 0;
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTutorById = async (req, res) => {
  try {
    const profile = await TutorProfile.findOne({ user: req.params.tutorId })
      .populate("user", "name email");

    if (!profile) {
      const profileByProfileId = await TutorProfile.findById(req.params.tutorId)
        .populate("user", "name email");
        
      if (!profileByProfileId) {
        return res.status(404).json({ message: "Tutor profile not found" });
      }
      return res.json(profileByProfileId);
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


module.exports = { getTutors, updateTutorProfile, getTutorProfile, getTutorById };