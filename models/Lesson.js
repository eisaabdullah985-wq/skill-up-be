const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    tutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    scheduledAt: { type: Date, required: true },
    duration: { type: Number, default: 60 }, // in minutes
    status: { 
        type: String, 
        enum: ['scheduled', 'completed', 'cancelled', 'available', 'reschedule_requested'], 
        default: 'available' 
    },
    meetingLink: { type: String },
    recordingUrl: { type: String },
    price: { type: Number, required: true },
    proposedDate: { 
        type: Date, 
        default: null 
    },
    isReviewed: {
        type: Boolean,
        default: false
    },
    review: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Review'
    }
}, { timestamps: true });

module.exports = mongoose.model('Lesson', lessonSchema);