import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { coursesAPI, enrollmentsAPI, lessonsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CourseDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchCourseDetails();
  }, [id]);

  const fetchCourseDetails = async () => {
    try {
      const [courseRes, lessonsRes] = await Promise.all([
        coursesAPI.getOne(id),
        lessonsAPI.getCourseLessons(id)
      ]);
      setCourse(courseRes.data.data);
      setLessons(lessonsRes.data.data);
    } catch (error) {
      console.error('Error:', error);
      setMessage('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setEnrolling(true);
    try {
      await enrollmentsAPI.enroll(id);
      setMessage('Successfully enrolled! Check "My Courses"');
      setTimeout(() => navigate('/my-courses'), 2000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Enrollment failed');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <div className="loading">Loading course...</div>;
  if (!course) return <div className="container">Course not found</div>;

  return (
    <div className="container">
      {message && (
        <div className={`alert ${message.includes('Success') ? 'alert-success' : 'alert-error'}`}>
          {message}
        </div>
      )}

      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
          <span className="badge badge-primary">{course.category}</span>
          <span className="badge badge-success">{course.level}</span>
          <span className="badge badge-warning">{course.status}</span>
        </div>
        
        <h1>{course.title}</h1>
        
        <div style={{ color: '#7f8c8d', marginTop: '10px' }}>
          <div>👤 Instructor: {course.instructor?.name}</div>
          <div>⭐ {course.ratings?.average.toFixed(1)} ({course.ratings?.count} reviews)</div>
          <div>👥 {course.metadata?.enrollmentCount} students enrolled</div>
          <div>🕐 {course.metadata?.duration} hours</div>
          <div>🌐 {course.metadata?.language}</div>
        </div>
      </div>

      <div className="grid grid-2">
        <div>
          <div className="card">
            <h2 className="card-header">About this course</h2>
            <p>{course.description}</p>
          </div>

          {course.learningOutcomes?.length > 0 && (
            <div className="card">
              <h3 className="card-header">What you'll learn</h3>
              <ul>
                {course.learningOutcomes.map((outcome, index) => (
                  <li key={index} style={{ marginBottom: '10px' }}>✓ {outcome}</li>
                ))}
              </ul>
            </div>
          )}

          {course.requirements?.length > 0 && (
            <div className="card">
              <h3 className="card-header">Requirements</h3>
              <ul>
                {course.requirements.map((req, index) => (
                  <li key={index} style={{ marginBottom: '10px' }}>{req}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div>
          <div className="card" style={{ position: 'sticky', top: '20px' }}>
            <div className="course-price" style={{ marginBottom: '20px' }}>
              ${course.price}
            </div>
            
            <button
              onClick={handleEnroll}
              className="btn btn-success"
              style={{ width: '100%', marginBottom: '15px' }}
              disabled={enrolling}
            >
              {enrolling ? 'Enrolling...' : 'Enroll Now'}
            </button>

            <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
              <h4 style={{ marginBottom: '15px' }}>This course includes:</h4>
              <div style={{ color: '#7f8c8d' }}>
                <div style={{ marginBottom: '8px' }}>📹 {lessons.length} lessons</div>
                <div style={{ marginBottom: '8px' }}>📱 Mobile and desktop access</div>
                <div style={{ marginBottom: '8px' }}>🏆 Certificate of completion</div>
                <div style={{ marginBottom: '8px' }}>♾️ Lifetime access</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '30px' }}>
        <h2 className="card-header">Course Content</h2>
        <div style={{ fontSize: '0.9rem', color: '#7f8c8d', marginBottom: '15px' }}>
          {lessons.length} lessons
        </div>
        
        {lessons.map((lesson, index) => (
          <div
            key={lesson._id}
            style={{
              padding: '15px',
              borderBottom: '1px solid #eee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <div style={{ fontWeight: '500' }}>
                {index + 1}. {lesson.title}
              </div>
              {lesson.description && (
                <div style={{ color: '#7f8c8d', fontSize: '0.9rem', marginTop: '5px' }}>
                  {lesson.description}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span className="badge badge-primary">{lesson.content?.type}</span>
              {lesson.content?.duration && (
                <span style={{ color: '#7f8c8d', fontSize: '0.9rem' }}>
                  {lesson.content.duration} min
                </span>
              )}
              {lesson.isFree && <span className="badge badge-success">Free</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CourseDetailPage;