const mongoose = require('mongoose');

const ExamSchema = new mongoose.Schema({
  batchCode: { type: String, required: true },

  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },

  examDate: { type: String, required: true },     // YYYY-MM-DD
  startTime: { type: String, required: true },    // HH:mm
  endTime: { type: String, required: true },      // HH:mm

  status: {
    type: String,
    enum: ['Scheduled', 'Ongoing', 'Completed'],
    default: 'Scheduled'
  },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Exam', ExamSchema);
