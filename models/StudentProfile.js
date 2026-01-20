const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    interests: [{ type: String }],
    learningGoals: { type: String },
    favoriteTutors: [{ 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    }],
    totalLessonsAttended: { type: Number, default: 0 },
    walletBalance: { type: Number, default: 0 } 
}, { timestamps: true });

module.exports = mongoose.model('StudentProfile', studentProfileSchema);