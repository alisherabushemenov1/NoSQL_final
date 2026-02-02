import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { coursesAPI, lessonsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const InstructorDashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // ===== LESSON MODAL =====
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [activeCourse, setActiveCourse] = useState(null);

  const [lessonLoading, setLessonLoading] = useState(false);
  const [lessonError, setLessonError] = useState('');

  // форма для урока (под твою schema)
  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    videoUrl: '',
    duration: 0,
    order: 1,
    isFreePreview: false, // UI-имя, на backend уйдёт как isFree
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user?.role !== 'instructor' && user?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await coursesAPI.getAll({
        instructor: user._id,
        limit: 100,
      });

      setCourses(response.data.data || []);
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Failed to load courses. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this course? This will also delete all lessons and enrollments.'
      )
    ) {
      return;
    }

    try {
      await coursesAPI.delete(courseId);
      alert('Course deleted successfully!');
      fetchCourses();
    } catch (err) {
      console.error('Error deleting course:', err);
      alert('Failed to delete course: ' + (err.response?.data?.message || err.message));
    }
  };

  // ===== OPEN/CLOSE MODAL =====
  const openAddLessonModal = (course) => {
    const totalLessons = course?.metadata?.totalLessons || 0;

    setActiveCourse(course);
    setLessonError('');

    setLessonForm({
      title: '',
      description: '',
      videoUrl: '',
      duration: 0,
      order: totalLessons + 1,
      isFreePreview: false,
    });

    setShowLessonModal(true);
  };

  const closeAddLessonModal = () => {
    if (lessonLoading) return;
    setShowLessonModal(false);
    setActiveCourse(null);
  };

  const onLessonChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLessonForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // ===== CREATE LESSON (payload под mongoose schema) =====
  const handleCreateLesson = async (e) => {
    e.preventDefault();
    if (!activeCourse?._id) return;

    setLessonError('');

    if (!lessonForm.title.trim()) {
      setLessonError('Lesson title is required.');
      return;
    }

    const payload = {
      title: lessonForm.title.trim(),
      description: lessonForm.description?.trim() || '',
      course: activeCourse._id, // required
      order: Number(lessonForm.order) || 1, // required
      content: {
        type: 'video', // required
        videoUrl: lessonForm.videoUrl?.trim() || '',
        duration: Number(lessonForm.duration) || 0,
      },
      isFree: Boolean(lessonForm.isFreePreview),
    };

    if (!payload.content.videoUrl) delete payload.content.videoUrl;

    try {
      setLessonLoading(true);
      await lessonsAPI.create(payload);

      alert('Lesson added successfully!');
      closeAddLessonModal();
      fetchCourses();
    } catch (err) {
      console.error('Error creating lesson:', err);
      setLessonError(err.response?.data?.message || err.message || 'Failed to create lesson.');
    } finally {
      setLessonLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  // ===== STATS =====
  const totalEnrollments = courses.reduce(
    (sum, course) => sum + (course.metadata?.enrollmentCount || 0),
    0
  );
  const totalRevenue = courses.reduce(
    (sum, course) => sum + course.price * (course.metadata?.enrollmentCount || 0),
    0
  );
  const averageRating =
    courses.length > 0
      ? (
          courses.reduce((sum, course) => sum + (course.ratings?.average || 0), 0) / courses.length
        ).toFixed(1)
      : 0;

  return (
    <div className="container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '30px',
        }}
      >
        <h1>Instructor Dashboard</h1>
        <Link to="/create-course" className="btn btn-success">
          + Create New Course
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '20px' }}>
          {error}
          <button
            onClick={fetchCourses}
            className="btn btn-secondary"
            style={{ marginLeft: '15px', padding: '5px 15px' }}
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-3" style={{ marginBottom: '30px' }}>
        <div className="card">
          <h3 style={{ color: '#3498db', fontSize: '2rem', marginBottom: '10px' }}>
            {courses.length}
          </h3>
          <p style={{ color: '#7f8c8d' }}>Total Courses</p>
        </div>

        <div className="card">
          <h3 style={{ color: '#2ecc71', fontSize: '2rem', marginBottom: '10px' }}>
            {totalEnrollments}
          </h3>
          <p style={{ color: '#7f8c8d' }}>Total Students</p>
        </div>

        <div className="card">
          <h3 style={{ color: '#f39c12', fontSize: '2rem', marginBottom: '10px' }}>
            ${totalRevenue.toFixed(2)}
          </h3>
          <p style={{ color: '#7f8c8d' }}>Total Revenue</p>
        </div>
      </div>

      <div className="card">
        <h2 className="card-header">My Courses ({courses.length})</h2>

        {courses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#7f8c8d' }}>
            <div style={{ fontSize: '3rem', marginBottom: '20px' }}>📚</div>
            <h3 style={{ marginBottom: '10px' }}>No courses yet</h3>
            <p style={{ marginBottom: '20px' }}>Create your first course to get started!</p>
            <Link to="/create-course" className="btn btn-success">
              + Create Your First Course
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #eee', backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Course</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Category</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Lessons</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Students</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Rating</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Price</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {courses.map((course) => (
                  <tr key={course._id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontWeight: '500', marginBottom: '3px' }}>{course.title}</div>
                      <div style={{ fontSize: '0.8rem', color: '#95a5a6' }}>
                        Created: {new Date(course.createdAt).toLocaleDateString()}
                      </div>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <span className="badge badge-primary">{course.category}</span>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <span
                        className={`badge badge-${
                          course.status === 'published'
                            ? 'success'
                            : course.status === 'draft'
                            ? 'warning'
                            : 'danger'
                        }`}
                      >
                        {course.status}
                      </span>
                    </td>

                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <strong>{course.metadata?.totalLessons || 0}</strong>
                    </td>

                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <strong>{course.metadata?.enrollmentCount || 0}</strong>
                    </td>

                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div>⭐ {(course.ratings?.average || 0).toFixed(1)}</div>
                      <div style={{ fontSize: '0.75rem', color: '#7f8c8d' }}>
                        ({course.ratings?.count || 0})
                      </div>
                    </td>

                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <strong style={{ color: '#2ecc71' }}>${course.price}</strong>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <div
                        style={{
                          display: 'flex',
                          gap: '5px',
                          justifyContent: 'center',
                          flexWrap: 'wrap',
                        }}
                      >
                        <Link
                          to={`/courses/${course._id}`}
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: '0.85rem' }}
                          title="View course"
                        >
                          👁️ View
                        </Link>

                        <button
                          onClick={() => openAddLessonModal(course)}
                          className="btn btn-success"
                          style={{ padding: '5px 10px', fontSize: '0.85rem' }}
                          title="Add lesson"
                        >
                          ➕ Lesson
                        </button>

                        <Link
                          to={`/edit-course/${course._id}`}
                          className="btn btn-primary"
                          style={{ padding: '5px 10px', fontSize: '0.85rem' }}
                          title="Edit course"
                        >
                          ✏️ Edit
                        </Link>

                        <button
                          onClick={() => handleDeleteCourse(course._id)}
                          className="btn btn-danger"
                          style={{ padding: '5px 10px', fontSize: '0.85rem' }}
                          title="Delete course"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ===== LESSON MODAL UI ===== */}
      {showLessonModal && (
        <div
          onClick={closeAddLessonModal}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 9999,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              background: '#fff',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
              <div>
                <h2 style={{ margin: 0 }}>Add Lesson</h2>
                <div style={{ color: '#7f8c8d', marginTop: '6px', fontSize: '0.9rem' }}>
                  Course: <strong>{activeCourse?.title}</strong>
                </div>
              </div>

              <button
                className="btn btn-secondary"
                onClick={closeAddLessonModal}
                disabled={lessonLoading}
                style={{ height: '38px' }}
                title="Close"
              >
                ✖
              </button>
            </div>

            {lessonError && (
              <div className="alert alert-error" style={{ marginTop: '15px' }}>
                {lessonError}
              </div>
            )}

            <form onSubmit={handleCreateLesson} style={{ marginTop: '15px' }}>
              <div style={{ display: 'grid', gap: '12px' }}>
                <div>
                  <label style={{ fontWeight: 600 }}>Title *</label>
                  <input
                    name="title"
                    value={lessonForm.title}
                    onChange={onLessonChange}
                    placeholder="Lesson title"
                    style={{ width: '100%', padding: '10px', marginTop: '6px' }}
                  />
                </div>

                <div>
                  <label style={{ fontWeight: 600 }}>Description</label>
                  <textarea
                    name="description"
                    value={lessonForm.description}
                    onChange={onLessonChange}
                    placeholder="What this lesson is about..."
                    rows={3}
                    style={{ width: '100%', padding: '10px', marginTop: '6px', resize: 'vertical' }}
                  />
                </div>

                <div>
                  <label style={{ fontWeight: 600 }}>Video URL</label>
                  <input
                    name="videoUrl"
                    value={lessonForm.videoUrl}
                    onChange={onLessonChange}
                    placeholder="https://..."
                    style={{ width: '100%', padding: '10px', marginTop: '6px' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontWeight: 600 }}>Duration (min)</label>
                    <input
                      type="number"
                      name="duration"
                      value={lessonForm.duration}
                      onChange={onLessonChange}
                      min="0"
                      style={{ width: '100%', padding: '10px', marginTop: '6px' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontWeight: 600 }}>Order *</label>
                    <input
                      type="number"
                      name="order"
                      value={lessonForm.order}
                      onChange={onLessonChange}
                      min="1"
                      style={{ width: '100%', padding: '10px', marginTop: '6px' }}
                    />
                  </div>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="checkbox"
                    name="isFreePreview"
                    checked={lessonForm.isFreePreview}
                    onChange={onLessonChange}
                  />
                  Free preview
                </label>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeAddLessonModal}
                    disabled={lessonLoading}
                  >
                    Cancel
                  </button>

                  <button type="submit" className="btn btn-success" disabled={lessonLoading}>
                    {lessonLoading ? 'Saving...' : 'Add Lesson'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorDashboardPage;
