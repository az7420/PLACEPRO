const { validationResult } = require('express-validator');
const JobModel = require('../models/jobModel');

// GET /api/jobs
const getAllJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const { rows, total } = await JobModel.findAll({ page, limit, search });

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

// GET /api/jobs/:id
const getJobById = async (req, res, next) => {
  try {
    const job = await JobModel.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    res.json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

// POST /api/jobs  (Admin only)
const createJob = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const jobId = await JobModel.create(req.body);
    const job = await JobModel.findById(jobId);
    res.status(201).json({ success: true, message: 'Job posted successfully.', data: job });
  } catch (error) {
    next(error);
  }
};

// PUT /api/jobs/:id  (Admin only)
const updateJob = async (req, res, next) => {
  try {
    const affected = await JobModel.update(req.params.id, req.body);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    const job = await JobModel.findById(req.params.id);
    res.json({ success: true, message: 'Job updated.', data: job });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/jobs/:id  (Admin only)
const deleteJob = async (req, res, next) => {
  try {
    const affected = await JobModel.delete(req.params.id);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    res.json({ success: true, message: 'Job deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllJobs, getJobById, createJob, updateJob, deleteJob };
