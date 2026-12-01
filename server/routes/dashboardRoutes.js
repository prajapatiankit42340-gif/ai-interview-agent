const express = require('express');
const router = express.Router();
const { getStats, getAnalytics } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All dashboard routes are protected

router.get('/stats', getStats);
router.get('/analytics', getAnalytics);

module.exports = router;
