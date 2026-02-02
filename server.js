require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- DIAGNOSTIC IMPORTS ----
const rAuth = require('./routes/auth');
const rCourses = require('./routes/courses');
const rEnroll = require('./routes/enrollments');

const rLessons = require('./routes/lessons');
app.use('/api/lessons', rLessons.default ? rLessons.default : rLessons);

const rUsers = require('./routes/users');

console.log('auth:', typeof rAuth);
console.log('courses:', typeof rCourses);
console.log('enrollments:', typeof rEnroll);
console.log('lessons:', typeof rLessons);
console.log('users:', typeof rUsers);
console.log('errorHandler:', typeof errorHandler);

// ---- ROUTES ----

app.use('/api/auth', rAuth);
app.use('/api/courses', rCourses);
app.use('/api/enrollments', rEnroll);
app.use('/api/lessons', rLessons);
app.use('/api/users', rUsers);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

// Error handler (should be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
