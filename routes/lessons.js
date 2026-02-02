const express = require('express');
const router = express.Router();

const {
  getCourseLessons,
  getLesson,
  createLesson,
  updateLesson,
  deleteLesson
} = require('../controllers/lessonController');

const { protect, authorize } = require('../middleware/auth');

router.get('/course/:courseId', getCourseLessons);
router.get('/:id', getLesson);
router.post('/', protect, authorize('instructor', 'admin'), createLesson);
router.put('/:id', protect, authorize('instructor', 'admin'), updateLesson);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteLesson);

module.exports = router;
