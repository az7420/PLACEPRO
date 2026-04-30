const { pool } = require('../config/db');

const PlacementModel = {
  findAll: async ({ page = 1, limit = 10 }) => {
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(
      `SELECT p.placement_id, p.student_id, p.company_id, p.job_id, p.joining_date,
              s.name AS student_name, s.email AS student_email,
              c.company_name, c.industry_type AS industry,
              j.package, j.job_location
       FROM placement p
       LEFT JOIN student s ON s.student_id = p.student_id
       LEFT JOIN company c ON c.company_id = p.company_id
       LEFT JOIN job j ON j.job_id = p.job_id
       ORDER BY p.placement_id DESC
       LIMIT ? OFFSET ?`,
      [parseInt(limit), parseInt(offset)]
    );

    const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM placement');

    return { rows, total };
  },

  findByStudentId: async (studentId) => {
    const [rows] = await pool.query(
      `SELECT p.placement_id, p.joining_date,
              c.company_name, c.industry_type AS industry,
              j.package, j.job_location
       FROM placement p
       LEFT JOIN company c ON c.company_id = p.company_id
       LEFT JOIN job j ON j.job_id = p.job_id
       WHERE p.student_id = ?`,
      [studentId]
    );
    return rows[0] || null;
  },

  count: async () => {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM placement');
    return total;
  },

  getMonthlyTrend: async () => {
    try {
      // No date filter — show all placements grouped by month
      // Also handles NULL joining_date (groups them as 'Unknown')
      const [rows] = await pool.query(
        `SELECT 
           COALESCE(DATE_FORMAT(joining_date, '%b %Y'), 'Pending') AS month,
           COUNT(*) as count
         FROM placement
         GROUP BY DATE_FORMAT(joining_date, '%Y-%m'), month
         ORDER BY MIN(joining_date) ASC`
      );
      return rows;
    } catch {
      return [];
    }
  },

  // Application status distribution for dashboard chart
  getApplicationStatusStats: async () => {
    try {
      const [rows] = await pool.query(
        `SELECT 
           COALESCE(ast.status_name, 'pending') AS name,
           COUNT(*) AS value
         FROM application a
         LEFT JOIN application_status_history ash ON ash.application_id = a.application_id
           AND ash.history_id = (
             SELECT MAX(h2.history_id) FROM application_status_history h2
             WHERE h2.application_id = a.application_id
           )
         LEFT JOIN application_status ast ON ast.status_id = ash.status_id
         GROUP BY COALESCE(ast.status_name, 'pending')`
      );
      return rows;
    } catch {
      return [];
    }
  },
};

module.exports = PlacementModel;
