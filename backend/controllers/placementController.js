const PlacementModel = require('../models/placementModel');
const StudentModel = require('../models/studentModel');
const CompanyModel = require('../models/companyModel');
const JobModel = require('../models/jobModel');

// GET /api/placements  (Admin)
const getAllPlacements = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const { rows, total } = await PlacementModel.findAll({ page, limit });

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

// GET /api/placements/mine  (Student)
const getMyPlacement = async (req, res, next) => {
  try {
    const studentId = req.user.studentId;
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Student ID not found.' });
    }

    const placement = await PlacementModel.findByStudentId(studentId);
    res.json({ success: true, data: placement || null });
  } catch (error) {
    next(error);
  }
};

// GET /api/placements/stats/trend  (Admin)
const getPlacementTrend = async (req, res, next) => {
  try {
    const trend = await PlacementModel.getMonthlyTrend();
    res.json({ success: true, data: trend });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard/stats  (Admin)
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalStudents, totalCompanies, totalJobs, totalPlacements] = await Promise.all([
      StudentModel.count(),
      CompanyModel.count(),
      JobModel.count(),
      PlacementModel.count(),
    ]);

    const trend = await PlacementModel.getMonthlyTrend();
    const hiringStats = await CompanyModel.getHiringStats();
    const appStatusStats = await PlacementModel.getApplicationStatusStats();

    res.json({
      success: true,
      data: {
        totalStudents,
        totalCompanies,
        totalJobs,
        totalPlacements,
        placementTrend: trend,
        companyHiring: hiringStats,
        applicationStatus: appStatusStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllPlacements, getMyPlacement, getPlacementTrend, getDashboardStats };
