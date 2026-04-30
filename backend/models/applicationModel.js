const { pool } = require('../config/db');

/**
 * application_status  → LOOKUP table: status_id (PK), status_name ('pending','shortlisted',...)
 * application_status_history → PER-APPLICATION: history_id, application_id, status_id (FK), updated_date
 *
 * Current status = latest row in application_status_history for that application_id
 */

// Helper: get status_id from status_name
const getStatusId = async (statusName) => {
  const [[row]] = await pool.query(
    'SELECT status_id FROM application_status WHERE status_name = ? LIMIT 1',
    [statusName]
  );
  if (!row) throw new Error(`Status '${statusName}' not found in application_status table`);
  return row.status_id;
};

// Subquery to get current status for each application (latest history row)
const CURRENT_STATUS_SELECT = `
  (SELECT ast.status_name
   FROM application_status_history ash2
   INNER JOIN application_status ast ON ast.status_id = ash2.status_id
   WHERE ash2.application_id = a.application_id
   ORDER BY ash2.history_id DESC
   LIMIT 1) AS status,
  (SELECT ash3.updated_date
   FROM application_status_history ash3
   WHERE ash3.application_id = a.application_id
   ORDER BY ash3.history_id DESC
   LIMIT 1) AS status_updated_at
`;

const ApplicationModel = {
  findAll: async ({ page = 1, limit = 10, search = '' }) => {
    const offset = (page - 1) * limit;
    const searchTerm = `%${search}%`;

    const [rows] = await pool.query(
      `SELECT a.application_id, a.student_id, a.job_id, a.application_date, a.resume_link,
              s.name AS student_name, s.email AS student_email,
              c.company_name, j.job_location, j.package,
              ${CURRENT_STATUS_SELECT}
       FROM application a
       LEFT JOIN student s ON s.student_id = a.student_id
       LEFT JOIN job j ON j.job_id = a.job_id
       LEFT JOIN company c ON c.company_id = j.company_id
       WHERE s.name LIKE ? OR c.company_name LIKE ?
       ORDER BY a.application_id DESC
       LIMIT ? OFFSET ?`,
      [searchTerm, searchTerm, parseInt(limit), parseInt(offset)]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM application a
       LEFT JOIN student s ON s.student_id = a.student_id
       LEFT JOIN job j ON j.job_id = a.job_id
       LEFT JOIN company c ON c.company_id = j.company_id
       WHERE s.name LIKE ? OR c.company_name LIKE ?`,
      [searchTerm, searchTerm]
    );

    return { rows, total };
  },

  findByStudentId: async (studentId) => {
    const [rows] = await pool.query(
      `SELECT a.application_id, a.job_id, a.application_date, a.resume_link,
              c.company_name, j.job_location, j.package, j.min_cgpa,
              ${CURRENT_STATUS_SELECT}
       FROM application a
       LEFT JOIN job j ON j.job_id = a.job_id
       LEFT JOIN company c ON c.company_id = j.company_id
       WHERE a.student_id = ?
       ORDER BY a.application_id DESC`,
      [studentId]
    );
    return rows;
  },

  findExisting: async (studentId, jobId) => {
    const [rows] = await pool.query(
      'SELECT * FROM application WHERE student_id = ? AND job_id = ?',
      [studentId, jobId]
    );
    return rows[0] || null;
  },

  create: async (studentId, jobId) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Generate next application_id (no AUTO_INCREMENT)
      const [[{ app_next }]] = await connection.query(
        'SELECT COALESCE(MAX(application_id), 0) + 1 AS app_next FROM application'
      );

      await connection.query(
        'INSERT INTO application (application_id, student_id, job_id, application_date) VALUES (?, ?, ?, CURDATE())',
        [app_next, studentId, jobId]
      );

      // Seed initial status: 'pending' (status_id = 1)
      try {
        const [[{ next_hist }]] = await connection.query(
          'SELECT COALESCE(MAX(history_id), 0) + 1 AS next_hist FROM application_status_history'
        );
        await connection.query(
          'INSERT INTO application_status_history (history_id, application_id, status_id, updated_date) VALUES (?, ?, 1, CURDATE())',
          [next_hist, app_next]
        );
      } catch (e) {
        console.log('History insert skipped:', e.message);
      }

      await connection.commit();
      return app_next;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  },

  updateStatus: async (applicationId, statusName) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Look up status_id from lookup table
      const statusId = await getStatusId(statusName);

      // Generate next history_id (no AUTO_INCREMENT)
      const [[{ next_hist }]] = await connection.query(
        'SELECT COALESCE(MAX(history_id), 0) + 1 AS next_hist FROM application_status_history'
      );

      await connection.query(
        'INSERT INTO application_status_history (history_id, application_id, status_id, updated_date) VALUES (?, ?, ?, CURDATE())',
        [next_hist, applicationId, statusId]
      );

      await connection.commit();
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  },

  getStatusHistory: async (applicationId) => {
    try {
      const [rows] = await pool.query(
        `SELECT ash.history_id, ash.updated_date, ast.status_name AS status
         FROM application_status_history ash
         INNER JOIN application_status ast ON ast.status_id = ash.status_id
         WHERE ash.application_id = ?
         ORDER BY ash.history_id ASC`,
        [applicationId]
      );
      return rows;
    } catch {
      return [];
    }
  },
};

module.exports = ApplicationModel;
