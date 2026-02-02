const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/User');

// @desc    Enroll in a course
// @route   POST /api/enrollments
// @access  Private
exports.enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      user: req.user.id,
      course: courseId
    });
    
    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course'
      });
    }
    
    // Create enrollment
    const enrollment = await Enrollment.create({
      user: req.user.id,
      course: courseId
    });
    
    // Increment course enrollment count using $inc
    await Course.findByIdAndUpdate(courseId, {
      $inc: { 'metadata.enrollmentCount': 1 }
    });
    
    res.status(201).json({
      success: true,
      data: enrollment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user enrollments
// @route   GET /api/enrollments/my-courses
// @access  Private
exports.getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user.id })
      .populate({
        path: 'course',
        populate: {
          path: 'instructor',
          select: 'name email'
        }
      })
      .sort('-enrolledAt');
    
    res.json({
      success: true,
      data: enrollments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update lesson progress (advanced update with $push and $set)
// @route   PUT /api/enrollments/:id/progress
// @access  Private
exports.updateProgress = async (req, res) => {
  try {
    const { lessonId } = req.body;
    
    const enrollment = await Enrollment.findById(req.params.id);
    
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }
    
    // Check ownership
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }
    
    // Check if lesson already completed
    const alreadyCompleted = enrollment.progress.completedLessons.some(
      cl => cl.lesson.toString() === lessonId
    );
    
    if (!alreadyCompleted) {
      // Add lesson to completed lessons using $push
      await Enrollment.findByIdAndUpdate(req.params.id, {
        $push: {
          'progress.completedLessons': {
            lesson: lessonId,
            completedAt: Date.now()
          }
        },
        $set: {
          'progress.lastAccessedLesson': lessonId,
          'progress.lastAccessedAt': Date.now()
        }
      });
      
      // Recalculate progress percentage
      const course = await Course.findById(enrollment.course).populate('lessons');
      const totalLessons = course.lessons.length;
      const completedCount = enrollment.progress.completedLessons.length + 1;
      const percentage = (completedCount / totalLessons) * 100;
      
      await Enrollment.findByIdAndUpdate(req.params.id, {
        $set: { 'progress.percentage': percentage }
      });
      
      // Check if course completed
      if (percentage === 100) {
        await Enrollment.findByIdAndUpdate(req.params.id, {
          $set: {
            status: 'completed',
            completedAt: Date.now()
          }
        });
        
        // Update user stats using $inc
        await User.findByIdAndUpdate(req.user.id, {
          $inc: { 'stats.coursesCompleted': 1 }
        });
      }
    }
    
    const updatedEnrollment = await Enrollment.findById(req.params.id)
      .populate('course')
      .populate('progress.completedLessons.lesson');
    
    res.json({
      success: true,
      data: updatedEnrollment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add course rating
// @route   PUT /api/enrollments/:id/rating
// @access  Private
exports.addRating = async (req, res) => {
  try {
    const { score, review } = req.body;
    
    const enrollment = await Enrollment.findById(req.params.id);
    
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }
    
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }
    
    // Update enrollment rating
    enrollment.rating = {
      score,
      review,
      ratedAt: Date.now()
    };
    await enrollment.save();
    
    // Update course rating using aggregation
    const ratings = await Enrollment.aggregate([
      {
        $match: {
          course: enrollment.course,
          'rating.score': { $exists: true }
        }
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating.score' },
          count: { $sum: 1 }
        }
      }
    ]);
    
    if (ratings.length > 0) {
      await Course.findByIdAndUpdate(enrollment.course, {
        $set: {
          'ratings.average': ratings[0].averageRating,
          'ratings.count': ratings[0].count
        }
      });
    }
    
    res.json({
      success: true,
      data: enrollment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete enrollment (unenroll)
// @route   DELETE /api/enrollments/:id
// @access  Private
exports.deleteEnrollment = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);
    
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }
    
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }
    
    // Decrement course enrollment count
    await Course.findByIdAndUpdate(enrollment.course, {
      $inc: { 'metadata.enrollmentCount': -1 }
    });
    
    await enrollment.deleteOne();
    
    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};