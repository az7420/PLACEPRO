const { pool } = require('../config/db');

const AuthModel = {
  // Find user by email
  findByEmail: async (email) => {
    const [rows] = await pool.query(
      'SELECT * FROM auth_users WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  },

  // Create a new auth user linked to a student
  create: async ({ email, passwordHash, role = 'student', studentId = null }) => {
    const [result] = await pool.query(
      'INSERT INTO auth_users (email, password_hash, role, student_id) VALUES (?, ?, ?, ?)',
      [email, passwordHash, role, studentId]
    );
    return result.insertId;
  },

  // Find by student_id
  findByStudentId: async (studentId) => {
    const [rows] = await pool.query(
      'SELECT * FROM auth_users WHERE student_id = ?',
      [studentId]
    );
    return rows[0] || null;
  },
};

module.exports = AuthModel;
