const router = require('express').Router();
const User = require('../models/User');
const Result = require('../models/Result');
const Teacher = require('../models/Teacher');
const Exam = require('../models/Exam'); // ✅ NEW
const { generateToken } = require('../utils/jwt');

const JWT_SECRET = process.env.JWT_SECRET || 'exam_secret_key';

router.post('/login', async (req, res) => {
  try {
    const { srn, password } = req.body;
    const user = await User.findOne({ srn });

    // 1️⃣ Basic Auth
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid Credentials" });
    }

    // 2️⃣ TEACHER LOGIN
    if (user.role === 'teacher') {
      const teacherProfile = await Teacher.findOne({ teacherSRN: srn });

      const token = generateToken(        { id: user._id, srn: user.srn, role: 'teacher' },
        JWT_SECRET,
        { expiresIn: '4h' }
      );

      return res.status(200).json({
        token,
        user: {
          ...user._doc,
          assignments: teacherProfile?.assignments || []
        },
        role: 'teacher'
      });

    }

    // 3️⃣ STUDENT LOGIN
    if (user.role === 'student') {

    if (!user.batchCode) {
        return res.status(403).json({
        message: 'No batch assigned to this student'
        });
    }

    // Fetch scheduled exam (single active exam per batch)
    const exam = await Exam.findOne({
        batchCode: user.batchCode,
        status: 'Scheduled'
    });

    if (!exam) {
        return res.status(403).json({
        message: 'No exam scheduled for your batch'
        });
    }

    // 🔑 CORRECT reattempt check (batch + subject based)
    const existingResult = await Result.findOne({
        studentSRN: user.srn,
        batchCode: exam.batchCode,
        subjectCode: exam.subjectCode
    });

    if (existingResult) {
        return res.status(200).json({
        user,
        role: 'student',
        alreadyAttempted: true,
        previousResult: existingResult,
        exam
        });
    }

    const token = generateToken(      {
        id: user._id,
        srn: user.srn,
        role: 'student',
        batchCode: user.batchCode
      },
      JWT_SECRET,
      { expiresIn: '4h' }
    );

    return res.status(200).json({
      token,
      user,
      role: 'student',
      alreadyAttempted: false,
      exam
    });

    }

    // 4️⃣ ADMIN
    const token = generateToken(      { id: user._id, srn: user.srn, role: 'admin' },
      JWT_SECRET,
      { expiresIn: '4h' }
    );

    return res.status(200).json({
      token,
      user,
      role: 'admin'
    });

  } catch (err) {
  console.error('AUTH LOGIN ERROR 👉', err);
  res.status(500).json({ error: err.message });
    }
});

module.exports = router;
