import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import CourseDetailPage from './pages/CourseDetailPage';
import MyCoursesPage from './pages/MyCoursesPage';
import InstructorDashboardPage from './pages/InstructorDashboardPage';
import CreateCoursePage from './pages/CreateCoursePage';
import LoginPage from './pages/LoginPage';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading">Loading...</div>;
  }
  
  return user ? children : <Navigate to="/login" />;
};

// Instructor Route Component
const InstructorRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading">Loading...</div>;
  }
  
  return user && (user.role === 'instructor' || user.role === 'admin') 
    ? children 
    : <Navigate to="/" />;
};

function AppContent() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses/:id" element={<CourseDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        
        <Route 
          path="/my-courses" 
          element={
            <ProtectedRoute>
              <MyCoursesPage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/dashboard" 
          element={
            <InstructorRoute>
              <InstructorDashboardPage />
            </InstructorRoute>
          } 
        />
        
        <Route 
          path="/create-course" 
          element={
            <InstructorRoute>
              <CreateCoursePage />
            </InstructorRoute>
          } 
        />
        
        <Route 
          path="/edit-course/:id" 
          element={
            <InstructorRoute>
              <CreateCoursePage />
            </InstructorRoute>
          } 
        />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;