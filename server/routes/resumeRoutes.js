const express = require('express');
const router = express.Router();
const {
  uploadResume,
  getResumes,
  getResumeById,
  analyzeResumeAgain,
  deleteResume
} = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');
const { handleUpload } = require('../middleware/uploadMiddleware');

router.use(protect); // All resume routes are protected

router.post('/upload', handleUpload, uploadResume);
router.get('/', getResumes);
router.get('/:id', getResumeById);
router.post('/:id/analyze', analyzeResumeAgain);
router.delete('/:id', deleteResume);

module.exports = router;
