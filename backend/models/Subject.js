const mongoose = require('mongoose');

const SubjectSchema = new mongoose.Schema({
  subjectCode: { type: String, required: true }, // OS, CN
  subjectName: { type: String, required: true }  // Operating Systems
});

module.exports = mongoose.model('Subject', SubjectSchema);
