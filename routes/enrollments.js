const express = require('express');
const router = express.Router();
const {
  enrollCourse,
  getMyEnrollments,
  updateProgress,
  addRating,
  deleteEnrollment
} = require('../controllers/enrollmentController');
const { protect } = require('../middleware/auth');

router.post('/', protect, enrollCourse);
router.get('/my-courses', protect, getMyEnrollments);
router.put('/:id/progress', protect, updateProgress);
router.put('/:id/rating', protect, addRating);
router.delete('/:id', protect, deleteEnrollment);

module.exports = router;