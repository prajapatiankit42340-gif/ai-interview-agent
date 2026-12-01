const express = require('express');
const router = express.Router();
const {
  startInterview,
  submitAnswer,
  getNextQuestion,
  endInterview,
  getInterviews,
  getInterviewById,
  deleteInterview
} = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All interview routes are protected

router.post('/start', startInterview);
router.post('/:id/answer', submitAnswer);
router.post('/:id/next-question', getNextQuestion);
router.post('/:id/end', endInterview);
router.get('/', getInterviews);
router.get('/:id', getInterviewById);
router.delete('/:id', deleteInterview);

module.exports = router;
