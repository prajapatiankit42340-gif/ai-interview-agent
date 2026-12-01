const express = require('express');
const router = express.Router();
const { getReportByInterviewId } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All report routes are protected

router.get('/:interviewId', getReportByInterviewId);

module.exports = router;
