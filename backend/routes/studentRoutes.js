const express = require('express');
const { body } = require('express-validator');
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', requireRole('admin'), getAllStudents);
router.get('/:id', getStudentById);

router.post(
  '/',
  requireRole('admin'),
  [
    body('name').notEmpty().withMessage('Name required'),
    body('email').isEmail().withMessage('Valid email required'),
  ],
  createStudent
);

router.put('/:id', updateStudent);
router.delete('/:id', requireRole('admin'), deleteStudent);

module.exports = router;
