const mongoose = require('mongoose');

const BatchSchema = new mongoose.Schema({
  batchCode: { type: String, required: true, unique: true }, // MTECH-CSE-27
  batchName: { type: String, required: true },              // M.Tech CSE 27 Batch

  subjects: [
    {
      subjectCode: { type: String, required: true },        // OS
      subjectName: { type: String, required: true }         // Operating Systems
    }
  ],

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Batch', BatchSchema);
