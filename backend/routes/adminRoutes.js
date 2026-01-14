const router = require('express').Router();
const User = require('../models/User');
const Batch = require('../models/Batch');
const Teacher = require('../models/Teacher');

/* ======================================================
   STUDENTS (Batch-based)
====================================================== */

// ADD STUDENTS (Bulk supported)
router.post('/add-student', async (req, res) => {
  try {
    const students = Array.isArray(req.body) ? req.body : [req.body];
    if (!students.length) {
      return res.status(400).json({ error: 'No student data provided' });
    }

    const users = [];

    for (const s of students) {
      const { srn, name, motherName, dob, batchCode } = s;

      if (!srn || !name || !motherName || !dob || !batchCode) {
        return res.status(400).json({ error: 'Missing student fields', s });
      }

      const pwd =
        motherName.replace(/\s+/g, '').toLowerCase().substring(0, 4) +
        '@' +
        dob;

      users.push({
        srn,
        name,
        motherName,
        dob,
        batchCode,
        password: pwd,
        role: 'student'
      });
    }

    const inserted = await User.insertMany(users, { ordered: false });

    res.status(201).json({
      message: `Students created`,
      count: inserted.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE STUDENT
router.put('/update-student/:srn', async (req, res) => {
  const student = await User.findOneAndUpdate(
    { srn: req.params.srn, role: 'student' },
    { $set: req.body },
    { new: true }
  );

  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(student);
});

// DELETE STUDENT
router.delete('/delete-student/:srn', async (req, res) => {
  const deleted = await User.findOneAndDelete({
    srn: req.params.srn,
    role: 'student'
  });

  if (!deleted) return res.status(404).json({ error: 'Student not found' });
  res.json({ message: 'Student deleted' });
});

/* ======================================================
   BATCHES (WITH SUBJECTS)
====================================================== */

// CREATE BATCH
router.post('/create-batch', async (req, res) => {
  const { batchCode, batchName, subjects } = req.body;

  if (!batchCode || !batchName || !Array.isArray(subjects)) {
    return res.status(400).json({ error: 'Invalid batch data' });
  }

  const batch = new Batch({ batchCode, batchName, subjects });
  await batch.save();

  res.status(201).json({ message: 'Batch created', batch });
});

// GET BATCHES
router.get('/batches', async (req, res) => {
  const batches = await Batch.find({});
  res.json(batches);
});

// DELETE BATCH (CASCADE)
router.delete('/delete-batch/:batchCode', async (req, res) => {
  const { batchCode } = req.params;

  const batch = await Batch.findOne({ batchCode });
  if (!batch) return res.status(404).json({ error: 'Batch not found' });

  // delete students
  const studentsDeleted = await User.deleteMany({
    role: 'student',
    batchCode
  });

  // remove assignments from teachers
  const teachersUpdated = await Teacher.updateMany(
    { 'assignments.batchCode': batchCode },
    { $pull: { assignments: { batchCode } } }
  );

  await Batch.deleteOne({ batchCode });

  res.json({
    message: 'Batch deleted',
    studentsDeleted: studentsDeleted.deletedCount,
    teachersUpdated: teachersUpdated.modifiedCount
  });
});

/* ======================================================
   TEACHERS
====================================================== */

// ASSIGN TEACHER TO BATCH + SUBJECT
router.post('/assign-teacher', async (req, res) => {
  const { srn, password, name, batchCode, subjectCode } = req.body;

  if (!srn || !batchCode || !subjectCode) {
    return res.status(400).json({ error: 'Missing teacher assignment data' });
  }

  // USER TABLE
  let user = await User.findOne({ srn });
  if (!user) {
    user = new User({ srn, password, name, role: 'teacher' });
  } else {
    user.role = 'teacher';
    user.name = name;
    if (password) user.password = password;
  }
  await user.save();

  // TEACHER TABLE
  const teacher = await Teacher.findOneAndUpdate(
    { teacherSRN: srn },
    {
      $addToSet: {
        assignments: { batchCode, subjectCode }
      }
    },
    { upsert: true, new: true }
  );

  res.json({ message: 'Teacher assigned', teacher });
});

// GET teacher assignments
router.get('/teacher/:srn/assignments', async (req, res) => {
  const teacher = await Teacher.findOne({ teacherSRN: req.params.srn });

  if (!teacher) {
    return res.status(404).json({ error: 'Teacher not found' });
  }

  res.json(teacher.assignments || []);
});

// UPDATE teacher assignments (replace all)
router.put('/teacher/:srn/assignments', async (req, res) => {
  const { assignments } = req.body;

  if (!Array.isArray(assignments)) {
    return res.status(400).json({ error: 'Invalid assignments format' });
  }

  const teacher = await Teacher.findOneAndUpdate(
    { teacherSRN: req.params.srn },
    { assignments },
    { new: true }
  );

  if (!teacher) {
    return res.status(404).json({ error: 'Teacher not found' });
  }

  res.json({
    message: 'Teacher assignments updated',
    teacher
  });
});


// UPDATE TEACHER BASIC INFO (USER TABLE)
router.put('/update-teacher/:srn', async (req, res) => {
  const { name } = req.body;

  const user = await User.findOneAndUpdate(
    { srn: req.params.srn, role: 'teacher' },
    { $set: { name } },
    { new: true }
  );

  if (!user) {
    return res.status(404).json({ error: 'Teacher not found' });
  }

  res.json(user);
});


// DELETE TEACHER
router.delete('/delete-teacher/:srn', async (req, res) => {
  await Teacher.findOneAndDelete({ teacherSRN: req.params.srn });
  await User.findOneAndDelete({ srn: req.params.srn, role: 'teacher' });

  res.json({ message: 'Teacher deleted' });
});

/* ======================================================
   FETCH USER (ADMIN MANAGE)
====================================================== */

router.get('/user/:srn', async (req, res) => {
  const user = await User.findOne({ srn: req.params.srn });
  if (user) return res.json(user);

  const teacher = await Teacher.findOne({ teacherSRN: req.params.srn });
  if (teacher) return res.json(teacher);

  res.status(404).json({ error: 'User not found' });
});

module.exports = router;
