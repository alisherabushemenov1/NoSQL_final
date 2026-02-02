const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');

// @desc    Get all courses with pagination, filtering, and sorting
// @route   GET /api/courses
// @access  Public
exports.getCourses = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, level, search, sort = '-createdAt', instructor } = req.query;
    
    // If instructor filter is provided, show all courses (including drafts)
    // Otherwise, only show published courses
    const query = instructor ? { instructor } : { status: 'published' };
    
    if (category) query.category = category;
    if (level) query.level = level;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    console.log('getCourses query:', query); // Debug log
    
    const courses = await Course.find(query)
      .populate('instructor', 'name email profile.avatar')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    console.log('Found courses:', courses.length); // Debug log
    
    const count = await Course.countDocuments(query);
    
    res.json({
      success: true,
      data: courses,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('getCourses error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public
exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name email profile')
      .populate('lessons');
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create course
// @route   POST /api/courses
// @access  Private (Instructor/Admin)
exports.createCourse = async (req, res) => {
  try {
    req.body.instructor = req.user.id;
    
    const course = await Course.create(req.body);
    
    res.status(201).json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update course (advanced update operations)
// @route   PUT /api/courses/:id
// @access  Private (Instructor/Admin)
exports.updateCourse = async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    // Check ownership
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this course'
      });
    }
    
    // Advanced update operations using $set, $push, $inc
    const updateOps = {};
    
    if (req.body.title) updateOps.title = req.body.title;
    if (req.body.description) updateOps.description = req.body.description;
    if (req.body.price !== undefined) updateOps.price = req.body.price;
    if (req.body.category) updateOps.category = req.body.category;
    if (req.body.level) updateOps.level = req.body.level;
    if (req.body.thumbnail) updateOps.thumbnail = req.body.thumbnail;
    
    // Update metadata
    if (req.body.metadata) {
      updateOps['metadata.duration'] = req.body.metadata.duration;
      updateOps['metadata.language'] = req.body.metadata.language;
    }
    
    // Push to arrays
    if (req.body.addRequirement) {
      await Course.findByIdAndUpdate(req.params.id, {
        $push: { requirements: req.body.addRequirement }
      });
    }
    
    if (req.body.addOutcome) {
      await Course.findByIdAndUpdate(req.params.id, {
        $push: { learningOutcomes: req.body.addOutcome }
      });
    }
    
    // Pull from arrays
    if (req.body.removeRequirement) {
      await Course.findByIdAndUpdate(req.params.id, {
        $pull: { requirements: req.body.removeRequirement }
      });
    }
    
    course = await Course.findByIdAndUpdate(
      req.params.id,
      { $set: updateOps },
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (Instructor/Admin)
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    // Check ownership
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this course'
      });
    }
    
    // Delete all lessons for this course
    await Lesson.deleteMany({ course: req.params.id });
    
    // Delete all enrollments for this course
    await Enrollment.deleteMany({ course: req.params.id });
    
    await course.deleteOne();
    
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

// @desc    Get course statistics (Aggregation)
// @route   GET /api/courses/stats/overview
// @access  Private (Admin)
exports.getCourseStats = async (req, res) => {
  try {
    const stats = await Course.aggregate([
      {
        $match: { status: 'published' }
      },
      {
        $group: {
          _id: '$category',
          totalCourses: { $sum: 1 },
          averagePrice: { $avg: '$price' },
          totalEnrollments: { $sum: '$metadata.enrollmentCount' },
          averageRating: { $avg: '$ratings.average' }
        }
      },
      {
        $sort: { totalCourses: -1 }
      }
    ]);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get instructor's course analytics (Advanced Aggregation)
// @route   GET /api/courses/stats/instructor/:instructorId
// @access  Private
exports.getInstructorAnalytics = async (req, res) => {
  try {
    const analytics = await Course.aggregate([
      {
        $match: {
          instructor: require('mongoose').Types.ObjectId(req.params.instructorId)
        }
      },
      {
        $lookup: {
          from: 'enrollments',
          localField: '_id',
          foreignField: 'course',
          as: 'enrollments'
        }
      },
      {
        $project: {
          title: 1,
          category: 1,
          price: 1,
          status: 1,
          totalEnrollments: { $size: '$enrollments' },
          activeEnrollments: {
            $size: {
              $filter: {
                input: '$enrollments',
                as: 'enrollment',
                cond: { $eq: ['$$enrollment.status', 'active'] }
              }
            }
          },
          completedEnrollments: {
            $size: {
              $filter: {
                input: '$enrollments',
                as: 'enrollment',
                cond: { $eq: ['$$enrollment.status', 'completed'] }
              }
            }
          },
          averageProgress: { $avg: '$enrollments.progress.percentage' },
          revenue: {
            $multiply: ['$price', { $size: '$enrollments' }]
          }
        }
      },
      {
        $group: {
          _id: null,
          courses: { $push: '$$ROOT' },
          totalRevenue: { $sum: '$revenue' },
          totalEnrollments: { $sum: '$totalEnrollments' },
          totalCourses: { $sum: 1 }
        }
      }
    ]);
    
    res.json({
      success: true,
      data: analytics[0] || {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};