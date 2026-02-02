import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { coursesAPI, lessonsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CreateCoursePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'programming',
    level: 'beginner',
    price: 0,
    status: 'draft',
    requirements: '',
    learningOutcomes: '',
    duration: 0,
    language: 'English'
  });

  useEffect(() => {
    if (user?.role !== 'instructor' && user?.role !== 'admin') {
      navigate('/');
      return;
    }
    if (id) {
      fetchCourse();
    }
  }, [id, user]);

  const fetchCourse = async () => {
    try {
      const response = await coursesAPI.getOne(id);
      const course = response.data.data;
      setFormData({
        title: course.title,
        description: course.description,
        category: course.category,
        level: course.level,
        price: course.price,
        status: course.status,
        requirements: course.requirements?.join('\n') || '',
        learningOutcomes: course.learningOutcomes?.join('\n') || '',
        duration: course.metadata?.duration || 0,
        language: course.metadata?.language || 'English'
      });
    } catch (error) {
      setMessage('Failed to load course');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const courseData = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      level: formData.level,
      price: parseFloat(formData.price),
      status: formData.status,
      requirements: formData.requirements.split('\n').filter(r => r.trim()),
      learningOutcomes: formData.learningOutcomes.split('\n').filter(o => o.trim()),
      metadata: {
        duration: parseFloat(formData.duration),
        language: formData.language
      }
    };

    try {
      if (id) {
        await coursesAPI.update(id, courseData);
        setMessage('Course updated successfully!');
      } else {
        const response = await coursesAPI.create(courseData);
        setMessage('Course created successfully!');
        setTimeout(() => navigate(`/courses/${response.data.data._id}`), 2000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 style={{ marginBottom: '20px' }}>
        {id ? 'Edit Course' : 'Create New Course'}
      </h1>

      {message && (
        <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-error'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="card">
          <h2 className="card-header">Basic Information</h2>

          <div className="form-group">
            <label className="form-label">Course Title *</label>
            <input
              type="text"
              name="title"
              className="form-input"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="e.g., Complete Web Development Bootcamp"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              name="description"
              className="form-textarea"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Describe what students will learn in this course..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                name="category"
                className="form-select"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="programming">Programming</option>
                <option value="design">Design</option>
                <option value="business">Business</option>
                <option value="marketing">Marketing</option>
                <option value="data-science">Data Science</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Level *</label>
              <select
                name="level"
                className="form-select"
                value={formData.level}
                onChange={handleChange}
                required
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label">Price ($) *</label>
              <input
                type="number"
                name="price"
                className="form-input"
                value={formData.price}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Duration (hours)</label>
              <input
                type="number"
                name="duration"
                className="form-input"
                value={formData.duration}
                onChange={handleChange}
                min="0"
                step="0.5"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="card-header">Course Details</h2>

          <div className="form-group">
            <label className="form-label">Requirements</label>
            <textarea
              name="requirements"
              className="form-textarea"
              value={formData.requirements}
              onChange={handleChange}
              placeholder="Enter each requirement on a new line..."
            />
            <small style={{ color: '#7f8c8d' }}>One requirement per line</small>
          </div>

          <div className="form-group">
            <label className="form-label">Learning Outcomes</label>
            <textarea
              name="learningOutcomes"
              className="form-textarea"
              value={formData.learningOutcomes}
              onChange={handleChange}
              placeholder="Enter each learning outcome on a new line..."
            />
            <small style={{ color: '#7f8c8d' }}>One outcome per line</small>
          </div>

          <div className="form-group">
            <label className="form-label">Language</label>
            <input
              type="text"
              name="language"
              className="form-input"
              value={formData.language}
              onChange={handleChange}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="submit"
            className="btn btn-success"
            disabled={loading}
          >
            {loading ? 'Saving...' : id ? 'Update Course' : 'Create Course'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCoursePage;