const mongoose = require('mongoose');

const recordingSchema = new mongoose.Schema({
    lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
    tutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Authorized viewers
    videoUrl: { type: String, required: true },
    publicId: { type: String }, // Cloudinary public ID for deletion
    duration: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Recording', recordingSchema);