const ApplicationModel = require('../models/applicationModel');

// POST /api/applications/apply  (Student only)
const applyToJob = async (req, res, next) => {
  try {
    const { job_id } = req.body;
    const studentId = req.user.studentId;

    if (!job_id) {
      return res.status(400).json({ success: false, message: 'job_id is required.' });
    }
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Student ID not found in token.' });
    }

    // Check for duplicate application
    const existing = await ApplicationModel.findExisting(studentId, job_id);
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already applied to this job.' });
    }

    const applicationId = await ApplicationModel.create(studentId, job_id);
    res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      data: { applicationId },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/applications  (Admin only)
const getAllApplications = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const { rows, total } = await ApplicationModel.findAll({ page, limit, search });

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

// GET /api/applications/mine  (Student only)
const getMyApplications = async (req, res, next) => {
  try {
    const studentId = req.user.studentId;
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Student ID not found.' });
    }

    const rows = await ApplicationModel.findByStudentId(studentId);
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/applications/:id/status  (Admin only)
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { pool } = require('../config/db');

    const validStatuses = ['pending', 'shortlisted', 'rejected', 'offered', 'placed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Valid values: ${validStatuses.join(', ')}` });
    }

    // Update the status in application_status_history
    await ApplicationModel.updateStatus(id, status);

    // ── Auto-create placement record when status = 'placed' ───────────────────
    if (status === 'placed') {
      // Get the application details
      const [[app]] = await pool.query(
        `SELECT a.student_id, a.job_id, j.company_id
         FROM application a
         LEFT JOIN job j ON j.job_id = a.job_id
         WHERE a.application_id = ?`,
        [id]
      );

      if (app) {
        // Check if placement already exists for this student
        const [[existing]] = await pool.query(
          'SELECT placement_id FROM placement WHERE student_id = ?',
          [app.student_id]
        );

        if (!existing) {
          // Generate next placement_id (no AUTO_INCREMENT)
          const [[{ next_id }]] = await pool.query(
            'SELECT COALESCE(MAX(placement_id), 0) + 1 AS next_id FROM placement'
          );

          await pool.query(
            `INSERT INTO placement (placement_id, student_id, company_id, job_id)
             VALUES (?, ?, ?, ?)`,
            [next_id, app.student_id, app.company_id, app.job_id]
          );

          console.log(`✅ Placement created for student_id=${app.student_id}`);
        }
      }
    }

    res.json({ success: true, message: `Application status updated to "${status}".` });
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/:id/history  (Auth)
const getApplicationHistory = async (req, res, next) => {
  try {
    const history = await ApplicationModel.getStatusHistory(req.params.id);
    res.json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
};

module.exports = { applyToJob, getAllApplications, getMyApplications, updateApplicationStatus, getApplicationHistory };
