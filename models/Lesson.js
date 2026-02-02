const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a lesson title'],
    trim: true
  },
  description: String,
  // Referenced course
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  order: {
    type: Number,
    required: true
  },
  // Embedded content
  content: {
    type: {
      type: String,
      enum: ['video', 'text', 'quiz', 'assignment'],
      required: true
    },
    videoUrl: String,
    textContent: String,
    duration: Number, // in minutes
    resources: [{
      title: String,
      url: String,
      type: String
    }]
  },
  isFree: {
    type: Boolean,
    default: false
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Lesson', lessonSchema);