const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
    lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
}, { timestamps: true });


reviewSchema.index({ student: 1, lesson: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);