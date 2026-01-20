const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    bookingDate: { type: Date, default: Date.now },
    proposedDate: {
        type: Date,
        default: null
    },
    status: { 
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'completed', 'reschedule_requested', 'refunded'], 
        default: 'pending' 
    },
    rescheduleStatus: { 
        type: String, 
        enum: ['accepted', 'declined', null], 
        default: null 
    },
    tutorNotification: {
        type: String,
        enum: ['new_booking', 'cancelled_by_student', 'reschedule_requested', null],
        default: null
    }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);