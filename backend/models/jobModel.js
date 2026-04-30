const { pool } = require('../config/db');

const JobModel = {
  findAll: async ({ page = 1, limit = 10, search = '' }) => {
    const offset = (page - 1) * limit;
    const searchTerm = `%${search}%`;

    const [rows] = await pool.query(
      `SELECT j.job_id, j.company_id, j.package, j.min_cgpa, j.job_location,
              c.company_name, c.industry_type AS industry, c.location AS company_city
       FROM job j
       LEFT JOIN company c ON c.company_id = j.company_id
       WHERE c.company_name LIKE ? OR j.job_location LIKE ?
       ORDER BY j.job_id DESC
       LIMIT ? OFFSET ?`,
      [searchTerm, searchTerm, parseInt(limit), parseInt(offset)]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total
       FROM job j
       LEFT JOIN company c ON c.company_id = j.company_id
       WHERE c.company_name LIKE ? OR j.job_location LIKE ?`,
      [searchTerm, searchTerm]
    );

    return { rows, total };
  },

  findById: async (id) => {
    const [rows] = await pool.query(
      `SELECT j.job_id, j.company_id, j.package, j.min_cgpa, j.job_location,
              c.company_name, c.industry_type AS industry
       FROM job j
       LEFT JOIN company c ON c.company_id = j.company_id
       WHERE j.job_id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  create: async ({ company_id, package: pkg, min_cgpa, job_location }) => {
    // Manually generate next ID (workaround when AUTO_INCREMENT is not set)
    const [[{ next_id }]] = await pool.query(
      'SELECT COALESCE(MAX(job_id), 0) + 1 AS next_id FROM job'
    );
    await pool.query(
      `INSERT INTO job (job_id, company_id, package, min_cgpa, job_location)
       VALUES (?, ?, ?, ?, ?)`,
      [next_id, company_id, pkg || null, min_cgpa || null, job_location || null]
    );
    return next_id;
  },

  update: async (id, fields) => {
    const updates = [];
    const values = [];

    if (fields.company_id !== undefined)   { updates.push(`company_id = ?`);   values.push(fields.company_id); }
    if (fields.package !== undefined)      { updates.push(`package = ?`);       values.push(fields.package); }
    if (fields.min_cgpa !== undefined)     { updates.push(`min_cgpa = ?`);      values.push(fields.min_cgpa); }
    if (fields.job_location !== undefined) { updates.push(`job_location = ?`);  values.push(fields.job_location); }

    if (updates.length === 0) return null;
    values.push(id);

    const [result] = await pool.query(
      `UPDATE job SET ${updates.join(', ')} WHERE job_id = ?`,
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

      // Delete all related child records (deepest first)
      await connection.query(
        `DELETE ash FROM application_status_history ash
         INNER JOIN application a ON a.application_id = ash.application_id
         WHERE a.job_id = ?`, [id]
      );
      await connection.query(
        `DELETE i FROM interview i
         INNER JOIN application a ON a.application_id = i.application_id
         WHERE a.job_id = ?`, [id]
      );
      await connection.query('DELETE FROM application WHERE job_id = ?', [id]);
      await connection.query('DELETE FROM placement WHERE job_id = ?', [id]);

      // Delete the job
      const [result] = await connection.query('DELETE FROM job WHERE job_id = ?', [id]);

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
    const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM job');
    return total;
  },
};

module.exports = JobModel;
