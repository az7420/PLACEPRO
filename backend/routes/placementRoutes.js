const express = require('express');
const {
  getAllPlacements,
  getMyPlacement,
  getPlacementTrend,
  getDashboardStats,
} = require('../controllers/placementController');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/dashboard/stats', requireRole('admin'), getDashboardStats);
router.get('/trend', requireRole('admin'), getPlacementTrend);
router.get('/mine', requireRole('student'), getMyPlacement);
router.get('/', requireRole('admin'), getAllPlacements);

module.exports = router;
