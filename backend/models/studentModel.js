const { pool } = require('../config/db');

const StudentModel = {
  findAll: async ({ page = 1, limit = 10, search = '' }) => {
    const offset = (page - 1) * limit;
    const searchTerm = `%${search}%`;

    const [rows] = await pool.query(
      `SELECT s.student_id, s.name, s.email, s.phone, s.address, s.role
       FROM student s
       WHERE s.name LIKE ? OR s.email LIKE ?
       ORDER BY s.student_id DESC
       LIMIT ? OFFSET ?`,
      [searchTerm, searchTerm, parseInt(limit), parseInt(offset)]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM student WHERE name LIKE ? OR email LIKE ?`,
      [searchTerm, searchTerm]
    );

    return { rows, total };
  },

  findById: async (id) => {
    const [rows] = await pool.query(
      `SELECT student_id, name, email, phone, address, role FROM student WHERE student_id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  findByEmail: async (email) => {
    const [rows] = await pool.query('SELECT * FROM student WHERE email = ?', [email]);
    return rows[0] || null;
  },

  create: async ({ name, email, phone, address }) => {
    // Manually generate next ID (workaround when AUTO_INCREMENT is not set)
    const [[{ next_id }]] = await pool.query(
      'SELECT COALESCE(MAX(student_id), 0) + 1 AS next_id FROM student'
    );
    await pool.query(
      `INSERT INTO student (student_id, name, email, phone, address)
       VALUES (?, ?, ?, ?, ?)`,
      [next_id, name, email, phone || null, address || null]
    );
    return next_id;
  },

  update: async (id, fields) => {
    const updates = [];
    const values = [];

    if (fields.name !== undefined)    { updates.push(`name = ?`);    values.push(fields.name); }
    if (fields.phone !== undefined)   { updates.push(`phone = ?`);   values.push(fields.phone); }
    if (fields.address !== undefined) { updates.push(`address = ?`); values.push(fields.address); }

    if (updates.length === 0) return null;
    values.push(id);

    const [result] = await pool.query(
      `UPDATE student SET ${updates.join(', ')} WHERE student_id = ?`,
      values
    );
    return result.affectedRows;
  },

  delete: async (id) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Disable FK checks so we can delete regardless of unknown child tables
      await connection.query('SET FOREIGN_KEY_CHECKS = 0');

      // Delete all related child records
      await connection.query(
        `DELETE ash FROM application_status_history ash
         INNER JOIN application a ON a.application_id = ash.application_id
         WHERE a.student_id = ?`, [id]
      );
      await connection.query(
        `DELETE i FROM interview i
         INNER JOIN application a ON a.application_id = i.application_id
         WHERE a.student_id = ?`, [id]
      );
      await connection.query('DELETE FROM application WHERE student_id = ?', [id]);
      await connection.query('DELETE FROM placement WHERE student_id = ?', [id]);
      await connection.query('DELETE FROM student_skill_mapping WHERE student_id = ?', [id]);

      // Delete the student
      const [result] = await connection.query('DELETE FROM student WHERE student_id = ?', [id]);

      // Re-enable FK checks
      await connection.query('SET FOREIGN_KEY_CHECKS = 1');

      await connection.commit();
      return result.affectedRows;
    } catch (err) {
      await connection.query('SET FOREIGN_KEY_CHECKS = 1').catch(() => {});
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  },

  count: async () => {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM student');
    return total;
  },

  getSkills: async (studentId) => {
    try {
      const [rows] = await pool.query(
        `SELECT sk.skill_id, sk.skill_name
         FROM skill sk
         INNER JOIN student_skill_mapping ssm ON ssm.skill_id = sk.skill_id
         WHERE ssm.student_id = ?`,
        [studentId]
      );
      return rows;
    } catch {
      return [];
    }
  },
};

module.exports = StudentModel;
