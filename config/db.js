const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Create indexes after connection
    await createIndexes();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const createIndexes = async () => {
  try {
    const User = require('../models/User');
    const Course = require('../models/Course');
    const Enrollment = require('../models/Enrollment');
    const Lesson = require('../models/Lesson');

    
    // Compound indexes for better query performance
    await User.collection.createIndex({ email: 1 }, { unique: true });
    await Course.collection.createIndex({ title: 1, category: 1 });
    await Course.collection.createIndex({ instructor: 1, status: 1 });
    await Enrollment.collection.createIndex({ user: 1, course: 1 }, { unique: true });
    await Enrollment.collection.createIndex({ course: 1, status: 1 });
    await Lesson.collection.createIndex({ course: 1, order: 1 });
    
    console.log('Database indexes created successfully');
  } catch (error) {
    console.error('Error creating indexes:', error.message);
  }
};

module.exports = connectDB;