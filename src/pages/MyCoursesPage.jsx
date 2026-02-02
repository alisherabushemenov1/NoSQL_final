import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { enrollmentsAPI } from '../services/api';

const MyCoursesPage = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      const response = await enrollmentsAPI.getMyCourses();
      setEnrollments(response.data.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProgress = async (enrollmentId, lessonId) => {
    try {
      await enrollmentsAPI.updateProgress(enrollmentId, lessonId);
      fetchEnrollments();
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  const filteredEnrollments = enrollments.filter(enrollment => {
    if (filter === 'all') return true;
    return enrollment.status === filter;
  });

  if (loading) return <div className="loading">Loading your courses...</div>;

  return (
    <div className="container">
      <h1 style={{ marginBottom: '20px' }}>My Courses</h1>

      <div style={{ marginBottom: '30px' }}>
        <button
          onClick={() => setFilter('all')}
          className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ marginRight: '10px' }}
        >
          All ({enrollments.length})
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`btn ${filter === 'active' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ marginRight: '10px' }}
        >
          Active ({enrollments.filter(e => e.status === 'active').length})
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`btn ${filter === 'completed' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Completed ({enrollments.filter(e => e.status === 'completed').length})
        </button>
      </div>

      {filteredEnrollments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '50px' }}>
          <h2>No courses found</h2>
          <p style={{ color: '#7f8c8d', marginBottom: '20px' }}>
            {filter === 'all' 
              ? "You haven't enrolled in any courses yet" 
              : `No ${filter} courses`}
          </p>
          <Link to="/" className="btn btn-primary">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-2">
          {filteredEnrollments.map((enrollment) => (
            <div key={enrollment._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                <h3>{enrollment.course?.title}</h3>
                <span className={`badge badge-${
                  enrollment.status === 'completed' ? 'success' : 
                  enrollment.status === 'active' ? 'primary' : 'danger'
                }`}>
                  {enrollment.status}
                </span>
              </div>

              <div style={{ color: '#7f8c8d', fontSize: '0.9rem', marginBottom: '15px' }}>
                <div>Instructor: {enrollment.course?.instructor?.name}</div>
                <div>Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}</div>
                {enrollment.completedAt && (
                  <div>Completed: {new Date(enrollment.completedAt).toLocaleDateString()}</div>
                )}
              </div>

              <div style={{ marginBottom: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>Progress</span>
                  <span style={{ fontSize: '0.9rem', color: '#3498db' }}>
                    {enrollment.progress?.percentage.toFixed(0)}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${enrollment.progress?.percentage}%` }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <Link
                  to={`/courses/${enrollment.course?._id}`}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  Continue Learning
                </Link>
                {enrollment.status === 'completed' && !enrollment.rating?.score && (
                  <button
                    className="btn btn-secondary"
                    onClick={() => {/* Rate course modal */}}
                  >
                    Rate Course
                  </button>
                )}
              </div>

              {enrollment.rating?.score && (
                <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #eee' }}>
                  <div style={{ fontWeight: '500', marginBottom: '5px' }}>
                    Your rating: {'⭐'.repeat(enrollment.rating.score)}
                  </div>
                  {enrollment.rating.review && (
                    <div style={{ color: '#7f8c8d', fontSize: '0.9rem' }}>
                      {enrollment.rating.review}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCoursesPage;