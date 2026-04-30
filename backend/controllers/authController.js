const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { pool } = require('../config/db');
const AuthModel = require('../models/authModel');
const StudentModel = require('../models/studentModel');

// Generate JWT
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    // ── 1. Check hardcoded admin ──────────────────────────────────────────────
    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      const token = generateToken({ id: 0, email, role: 'admin', name: 'Administrator' });
      return res.json({
        success: true,
        message: 'Admin login successful',
        token,
        user: { id: 0, email, role: 'admin', name: 'Administrator' },
      });
    }

    // ── 2. Check auth_users table ─────────────────────────────────────────────
    let authUser = await AuthModel.findByEmail(email);

    if (!authUser) {
      // ── 3. Check if email belongs to an EXISTING student in student table ───
      const existingStudent = await StudentModel.findByEmail(email);

      if (!existingStudent) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      // Auto-create auth account for existing student (first-time login)
      const passwordHash = await bcrypt.hash(password, 10);
      await AuthModel.create({
        email,
        passwordHash,
        role: 'student',
        studentId: existingStudent.student_id,
      });

      authUser = await AuthModel.findByEmail(email);
    }

    // ── 4. Verify password ────────────────────────────────────────────────────
    const isMatch = await bcrypt.compare(password, authUser.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // ── 5. Fetch student data if student role ─────────────────────────────────
    let studentData = null;
    if (authUser.role === 'student' && authUser.student_id) {
      studentData = await StudentModel.findById(authUser.student_id);
    }

    const token = generateToken({
      id: authUser.id,
      email: authUser.email,
      role: authUser.role,
      name: studentData ? studentData.name : authUser.email,
      studentId: authUser.student_id,
    });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: authUser.id,
        email: authUser.email,
        role: authUser.role,
        name: studentData ? studentData.name : authUser.email,
        studentId: authUser.student_id,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password, phone, address } = req.body;

    // Check if email already registered
    const existing = await AuthModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create student record (only columns that exist in student table)
    const studentId = await StudentModel.create({
      name, email, phone: phone || null, address: address || null,
    });

    // Create auth user
    await AuthModel.create({ email, passwordHash, role: 'student', studentId });

    const token = generateToken({
      email,
      role: 'student',
      name,
      studentId,
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: { email, role: 'student', name, studentId },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    res.json({ success: true, user: req.user });
  } catch (error) {
    next(error);
  }
};

module.exports = { login, register, getMe };
