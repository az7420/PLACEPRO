const { pool } = require('../config/db');

const CompanyModel = {
  findAll: async ({ page = 1, limit = 10, search = '' }) => {
    const offset = (page - 1) * limit;
    const searchTerm = `%${search}%`;

    const [rows] = await pool.query(
      `SELECT company_id, company_name AS name, location, industry_type AS industry, hr_name
       FROM company
       WHERE company_name LIKE ? OR industry_type LIKE ? OR location LIKE ?
       ORDER BY company_id DESC
       LIMIT ? OFFSET ?`,
      [searchTerm, searchTerm, searchTerm, parseInt(limit), parseInt(offset)]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM company
       WHERE company_name LIKE ? OR industry_type LIKE ? OR location LIKE ?`,
      [searchTerm, searchTerm, searchTerm]
    );

    return { rows, total };
  },

  findById: async (id) => {
    const [rows] = await pool.query(
      `SELECT company_id, company_name AS name, location, industry_type AS industry, hr_name
       FROM company WHERE company_id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  create: async ({ name, industry, location, hr_name }) => {
    // Manually generate next ID (workaround when AUTO_INCREMENT is not set)
    const [[{ next_id }]] = await pool.query(
      'SELECT COALESCE(MAX(company_id), 0) + 1 AS next_id FROM company'
    );
    await pool.query(
      `INSERT INTO company (company_id, company_name, industry_type, location, hr_name)
       VALUES (?, ?, ?, ?, ?)`,
      [next_id, name, industry || null, location || null, hr_name || null]
    );
    return next_id;
  },

  update: async (id, fields) => {
    const updates = [];
    const values = [];

    if (fields.name !== undefined)      { updates.push(`company_name = ?`);   values.push(fields.name); }
    if (fields.industry !== undefined)  { updates.push(`industry_type = ?`);  values.push(fields.industry); }
    if (fields.location !== undefined)  { updates.push(`location = ?`);       values.push(fields.location); }
    if (fields.hr_name !== undefined)   { updates.push(`hr_name = ?`);        values.push(fields.hr_name); }

    if (updates.length === 0) return null;
    values.push(id);

    const [result] = await pool.query(
      `UPDATE company SET ${updates.join(', ')} WHERE company_id = ?`,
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
         INNER JOIN job j ON j.job_id = a.job_id
         WHERE j.company_id = ?`, [id]
      );
      await connection.query(
        `DELETE i FROM interview i
         INNER JOIN application a ON a.application_id = i.application_id
         INNER JOIN job j ON j.job_id = a.job_id
         WHERE j.company_id = ?`, [id]
      );
      await connection.query(
        `DELETE a FROM application a
         INNER JOIN job j ON j.job_id = a.job_id
         WHERE j.company_id = ?`, [id]
      );
      await connection.query('DELETE FROM placement WHERE company_id = ?', [id]);
      await connection.query('DELETE FROM job WHERE company_id = ?', [id]);

      // Delete the company
      const [result] = await connection.query('DELETE FROM company WHERE company_id = ?', [id]);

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
    const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM company');
    return total;
  },

  getHiringStats: async () => {
    const [rows] = await pool.query(
      `SELECT c.company_name AS name, COUNT(p.placement_id) as placements
       FROM company c
       LEFT JOIN placement p ON p.company_id = c.company_id
       GROUP BY c.company_id, c.company_name
       ORDER BY placements DESC
       LIMIT 10`
    );
    return rows;
  },
};

module.exports = CompanyModel;
