const express = require('express');
const { body } = require('express-validator');
const {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getAllJobs);
router.get('/:id', getJobById);

router.post(
  '/',
  requireRole('admin'),
  [
    body('company_id').notEmpty().withMessage('Company ID required'),
  ],
  createJob
);

router.put('/:id', requireRole('admin'), updateJob);
router.delete('/:id', requireRole('admin'), deleteJob);

module.exports = router;
