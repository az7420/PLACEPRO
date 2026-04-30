const { validationResult } = require('express-validator');
const StudentModel = require('../models/studentModel');

// GET /api/students  (Admin only)
const getAllStudents = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const { rows, total } = await StudentModel.findAll({ page, limit, search });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/students/:id
const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Students can only view their own profile
    if (req.user.role === 'student' && req.user.studentId !== parseInt(id)) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const student = await StudentModel.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const skills = await StudentModel.getSkills(id);
    res.json({ success: true, data: { ...student, skills } });
  } catch (error) {
    next(error);
  }
};

// POST /api/students  (Admin only)
const createStudent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const studentId = await StudentModel.create(req.body);
    const student = await StudentModel.findById(studentId);
    res.status(201).json({ success: true, message: 'Student created successfully.', data: student });
  } catch (error) {
    next(error);
  }
};

// PUT /api/students/:id
const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user.role === 'student' && req.user.studentId !== parseInt(id)) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const affected = await StudentModel.update(id, req.body);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Student not found or no changes made.' });
    }

    const student = await StudentModel.findById(id);
    res.json({ success: true, message: 'Student updated successfully.', data: student });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/students/:id  (Admin only)
const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const affected = await StudentModel.delete(id);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }
    res.json({ success: true, message: 'Student deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent };
