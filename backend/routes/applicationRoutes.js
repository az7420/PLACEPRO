const express = require('express');
const {
  applyToJob,
  getAllApplications,
  getMyApplications,
  updateApplicationStatus,
  getApplicationHistory,
} = require('../controllers/applicationController');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/apply', requireRole('student'), applyToJob);
router.get('/mine', requireRole('student'), getMyApplications);
router.get('/', requireRole('admin'), getAllApplications);
router.patch('/:id/status', requireRole('admin'), updateApplicationStatus);
router.get('/:id/history', getApplicationHistory);

module.exports = router;
