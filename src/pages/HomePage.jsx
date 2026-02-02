import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { coursesAPI } from '../services/api';

const HomePage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    fetchCourses();
  }, [search, category]);

  const fetchCourses = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      
      const response = await coursesAPI.getAll(params);
      setCourses(response.data.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading courses...</div>;

  return (
    <div className="container">
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ marginBottom: '20px' }}>Discover Online Courses</h1>
        
        <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="Search courses..."
            className="form-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1 }}
          />
          
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{ width: '200px' }}
          >
            <option value="">All Categories</option>
            <option value="programming">Programming</option>
            <option value="design">Design</option>
            <option value="business">Business</option>
            <option value="marketing">Marketing</option>
            <option value="data-science">Data Science</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <div className="grid grid-3">
        {courses.map((course) => (
          <div key={course._id} className="card course-card">
            <div
              className="course-thumbnail"
              style={{
                backgroundColor: '#3498db',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '3rem'
              }}
            >
              📚
            </div>
            <div className="course-info">
              <div style={{ marginBottom: '10px' }}>
                <span className="badge badge-primary">{course.category}</span>
                <span className="badge badge-success" style={{ marginLeft: '5px' }}>
                  {course.level}
                </span>
              </div>
              <h3 className="course-title">{course.title}</h3>
              <p style={{ color: '#7f8c8d', marginBottom: '10px' }}>
                {course.description.substring(0, 100)}...
              </p>
              <div style={{ fontSize: '0.9rem', color: '#95a5a6', marginBottom: '10px' }}>
                <div>👤 {course.instructor?.name}</div>
                <div>⭐ {course.ratings?.average.toFixed(1)} ({course.ratings?.count} reviews)</div>
                <div>👥 {course.metadata?.enrollmentCount} students</div>
              </div>
              <div className="course-meta">
                <div className="course-price">${course.price}</div>
                <Link to={`/courses/${course._id}`} className="btn btn-primary">
                  View Course
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {courses.length === 0 && (
        <div style={{ textAlign: 'center', padding: '50px', color: '#7f8c8d' }}>
          <h2>No courses found</h2>
          <p>Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
};

export default HomePage;