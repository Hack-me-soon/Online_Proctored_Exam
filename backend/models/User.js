// models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    srn: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: 'student' },
    
    // ADD THESE FIELDS HERE
    name: { type: String },
    motherName: { type: String },
    batchCode: { type: String }, // This must match the key 'course' in your route
    dob: { type: String }
});

module.exports = mongoose.model('User', UserSchema);