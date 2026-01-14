const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswerKey: {
    type: String,
    enum: ['A', 'B', 'C', 'D'],
    required: true
  },

  batchCode: { type: String, required: true, index: true },
  subjectCode: { type: String, required: true }
});

module.exports = mongoose.model('Question', QuestionSchema);
