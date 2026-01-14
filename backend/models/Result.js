const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
  studentSRN: { type: String, required: true },

  batchCode: { type: String, required: true },
  subjectCode: { type: String, required: true },

  score: Number,
  totalMarks: Number,

  status: {
    type: String,
    enum: ['Completed', 'Terminated'],
    required: true
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Result', ResultSchema);