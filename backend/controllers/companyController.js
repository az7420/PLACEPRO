const { validationResult } = require('express-validator');
const CompanyModel = require('../models/companyModel');

// GET /api/companies
const getAllCompanies = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const { rows, total } = await CompanyModel.findAll({ page, limit, search });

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

// GET /api/companies/:id
const getCompanyById = async (req, res, next) => {
  try {
    const company = await CompanyModel.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found.' });
    }
    res.json({ success: true, data: company });
  } catch (error) {
    next(error);
  }
};

// POST /api/companies  (Admin only)
const createCompany = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const companyId = await CompanyModel.create(req.body);
    const company = await CompanyModel.findById(companyId);
    res.status(201).json({ success: true, message: 'Company created.', data: company });
  } catch (error) {
    next(error);
  }
};

// PUT /api/companies/:id  (Admin only)
const updateCompany = async (req, res, next) => {
  try {
    const affected = await CompanyModel.update(req.params.id, req.body);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Company not found.' });
    }
    const company = await CompanyModel.findById(req.params.id);
    res.json({ success: true, message: 'Company updated.', data: company });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/companies/:id  (Admin only)
const deleteCompany = async (req, res, next) => {
  try {
    const affected = await CompanyModel.delete(req.params.id);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Company not found.' });
    }
    res.json({ success: true, message: 'Company deleted.' });
  } catch (error) {
    next(error);
  }
};

// GET /api/companies/stats/hiring  (Admin)
const getHiringStats = async (req, res, next) => {
  try {
    const stats = await CompanyModel.getHiringStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllCompanies, getCompanyById, createCompany, updateCompany, deleteCompany, getHiringStats };
