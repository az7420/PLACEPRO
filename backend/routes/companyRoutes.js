const express = require('express');
const { body } = require('express-validator');
const {
  getAllCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
  getHiringStats,
} = require('../controllers/companyController');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/stats/hiring', requireRole('admin'), getHiringStats);
router.get('/', getAllCompanies);
router.get('/:id', getCompanyById);

router.post(
  '/',
  requireRole('admin'),
  [body('name').notEmpty().withMessage('Company name required')],
  createCompany
);

router.put('/:id', requireRole('admin'), updateCompany);
router.delete('/:id', requireRole('admin'), deleteCompany);

module.exports = router;
