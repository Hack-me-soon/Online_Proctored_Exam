const mongoose = require('mongoose');

const TeacherSchema = new mongoose.Schema({
  teacherSRN: { type: String, required: true, unique: true, ref: 'User' },

  assignments: [
    {
      batchCode: { type: String, required: true },
      subjectCode: { type: String, required: true }
    }
  ]
});

module.exports = mongoose.model('Teacher', TeacherSchema);
