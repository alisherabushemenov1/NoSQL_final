import axios from 'axios';

const API_URL = '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Courses API
export const coursesAPI = {
  getAll: (params) => api.get('/courses', { params }),
  getOne: (id) => api.get(`/courses/${id}`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  delete: (id) => api.delete(`/courses/${id}`),
  getStats: () => api.get('/courses/stats/overview'),
  getInstructorAnalytics: (instructorId) => api.get(`/courses/stats/instructor/${instructorId}`),
};

// Enrollments API
export const enrollmentsAPI = {
  enroll: (courseId) => api.post('/enrollments', { courseId }),
  getMyCourses: () => api.get('/enrollments/my-courses'),
  updateProgress: (id, lessonId) => api.put(`/enrollments/${id}/progress`, { lessonId }),
  addRating: (id, data) => api.put(`/enrollments/${id}/rating`, data),
  delete: (id) => api.delete(`/enrollments/${id}`),
};

// Lessons API
export const lessonsAPI = {
  getCourseLessons: (courseId) => api.get(`/lessons/course/${courseId}`),
  getOne: (id) => api.get(`/lessons/${id}`),
  create: (data) => api.post('/lessons', data),
  update: (id, data) => api.put(`/lessons/${id}`, data),
  delete: (id) => api.delete(`/lessons/${id}`),
};

// Users API
export const usersAPI = {
  getAll: () => api.get('/users'),
  getOne: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

export default api;