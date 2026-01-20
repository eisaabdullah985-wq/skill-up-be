const Review = require('../models/Review');
const TutorProfile = require('../models/TutorProfile');
const Lesson = require('../models/Lesson');

// @route   POST /api/reviews
const createReview = async (req, res) => {
    try {
        const { tutorId, lessonId, rating, comment } = req.body;

        const lesson = await Lesson.findById(lessonId);
        if (!lesson || lesson.status !== 'completed' || lesson.student.toString() !== req.user._id.toString()) {
            return res.status(400).json({ message: "You can only review completed lessons you attended." });
        }

        const review = await Review.create({
            student: req.user._id,
            tutor: tutorId,
            lesson: lessonId,
            rating,
            comment
        });

        await Lesson.findByIdAndUpdate(lessonId, { 
            isReviewed: true,
            review: review._id
        });

        const reviews = await Review.find({ tutor: tutorId });
        const numReviews = reviews.length;
        const avgRating = reviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;

        await TutorProfile.findOneAndUpdate(
            { user: tutorId },
            { rating: avgRating, numReviews: numReviews }
        );

        res.status(201).json(review);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createReview };