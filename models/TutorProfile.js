const mongoose = require('mongoose');

const tutorProfileSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bio: { type: String, required: true },
    subjects: [{ type: String }],
    qualifications: [String],
    experience: { type: String, default: "0 years" },
    hourlyRate: { type: Number, min: 0 },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    availability: [{ type: String }],
    isVerified: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('TutorProfile', tutorProfileSchema);