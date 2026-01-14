const router = require('express').Router();
const Exam = require('../models/Exam');
const Question = require('../models/Question'); // Make sure you have this model
const Result = require('../models/Result');


// 3. SINGLE QUESTION ADD
router.post('/add-question', async (req, res) => {
    try {
        const VALID_KEYS = ['A', 'B', 'C', 'D'];

        // ✅ VALIDATION HERE
        if (!VALID_KEYS.includes(req.body.correctAnswerKey)) {
            return res.status(400).json({ error: "Invalid correctAnswerKey" });
        }

        const newQuestion = new Question(req.body);
        await newQuestion.save();
        res.status(201).json(newQuestion);

    } catch (err) {
        res.status(500).json({ error: "Failed to add question" });
    }
});

// GET QUESTIONS FOR A SUBJECT (Teacher view)
router.get('/questions/:batchCode/:subjectCode', async (req, res) => {
  try {
    const { batchCode, subjectCode } = req.params;

    const questions = await Question.find({
      batchCode,
      subjectCode
    });

    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.post('/submit', async (req, res) => {
  try {
    const { studentSRN, batchCode, subjectCode, answers } = req.body;

    // 1. Prevent reattempt
    const alreadyAttempted = await Result.findOne({
      studentSRN,
      batchCode,
      subjectCode
    });

    if (alreadyAttempted) {
      return res.status(403).json({
        error: 'Exam already attempted',
        status: alreadyAttempted.status
      });
    }

    // 2. Fetch correct questions
    const questions = await Question.find({
      batchCode,
      subjectCode
    });

    let score = 0;

    questions.forEach(q => {
      if (answers[q._id] === q.correctAnswerKey) {
        score++;
      }
    });

    // 3. Save result
    await new Result({
      studentSRN,
      batchCode,
      subjectCode,
      score,
      totalMarks: questions.length,
      status: 'Completed'
    }).save();

    res.json({ score, total: questions.length });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE QUESTION
router.delete('/question/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await Question.findByIdAndDelete(id);

    res.json({ message: 'Question deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete question' });
  }
});


router.post('/terminate', async (req, res) => {
  try {
    const { studentSRN, batchCode, subjectCode } = req.body;

    // Prevent duplicate termination
    const exists = await Result.findOne({
      studentSRN,
      batchCode,
      subjectCode
    });

    if (exists) {
      return res.json({ message: 'Already recorded' });
    }

    await new Result({
      studentSRN,
      batchCode,
      subjectCode,
      score: 0,
      totalMarks: 0,
      status: 'Terminated'
    }).save();

    res.json({ message: 'Violation recorded' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// This route would typically fetch from a "Results" collection
// For now, we'll assume you want to see who took the test
router.get('/analytics', async (req, res) => {
    try {
        // In a full system, you'd fetch from a 'Submissions' table
        // For this demo, we'll return a placeholder or the raw questions count
        const questions = await Question.find();
        res.json({
            totalQuestions: questions.length,
            averagePassScore: (questions.length * 0.5) // Example logic
        });
    } catch (err) {
        res.status(500).send(err);
    }
});

// SCHEDULE EXAMS (Admin)
router.post('/schedule', async (req, res) => {
  try {
    const { batchCode, exams } = req.body;

    if (!batchCode || !Array.isArray(exams) || !exams.length) {
      return res.status(400).json({ error: 'Invalid exam schedule data' });
    }

    // Remove old schedules for this batch (optional but recommended)
    await Exam.deleteMany({ batchCode });

    const formatted = exams.map(e => ({
      batchCode,
      subjectCode: e.subjectCode,
      subjectName: e.subjectName,
      examDate: e.examDate,
      startTime: e.startTime,
      endTime: e.endTime
    }));

    await Exam.insertMany(formatted);

    res.status(201).json({
      message: 'Exams scheduled successfully',
      count: formatted.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/schedule/:batchCode', async (req, res) => {
  const exams = await Exam.find({ 
    batchCode: req.params.batchCode,
    status: 'Scheduled'
  });

  res.json(exams); // ALWAYS array
});


module.exports = router;