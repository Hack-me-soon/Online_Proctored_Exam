const mongoose = require('mongoose');

const ExamScheduleSchema = new mongoose.Schema({
  batchCode: { type: String, required: true },
  subjectCode: { type: String, required: true },
  examDate: { type: Date, required: true },
  durationMinutes: { type: Number, default: 180 },
  isActive: { type: Boolean, default: true }
});

module.exports = mongoose.model('ExamSchedule', ExamScheduleSchema);
