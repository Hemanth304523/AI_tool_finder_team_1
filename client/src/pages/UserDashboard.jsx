import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import '../styles/dashboard.css';

const UserDashboard = () => {
  const { token } = useAuth();
  const [tools, setTools] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [selectedTool, setSelectedTool] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTools();
    fetchMyReviews();
  }, [token]);

  const fetchTools = async () => {
    try {
      const res = await fetch('http://localhost:8080/tools', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTools(data);
        
        // Extract unique categories
        const cats = [...new Set(data.map(t => t.category))];
        setCategories(cats);
      }
    } catch (err) {
      console.error('Error fetching tools:', err);
    }
  };

  const fetchMyReviews = async () => {
    try {
      const res = await fetch('http://localhost:8080/user/reviews', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMyReviews(data);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('http://localhost:8080/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tool_id: selectedTool.id,
          rating: reviewForm.rating,
          comment: reviewForm.comment,
        }),
      });

      if (res.ok) {
        setSuccess('Review submitted successfully! It will appear after admin approval.');
        setReviewForm({ rating: 5, comment: '' });
        setSelectedTool(null);
        setTimeout(() => {
          fetchMyReviews();
          setSuccess('');
        }, 2000);
      } else {
        setError('Failed to submit review');
      }
    } catch (err) {
      console.error('Error submitting review:', err);
      setError('An error occurred while submitting your review');
    }
    setLoading(false);
  };

  const filteredTools = tools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tool.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || tool.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getReviewStatus = (status) => {
    switch(status) {
      case 'approved': return <span className="status-approved">✓ Approved</span>;
      case 'pending': return <span className="status-pending">⏳ Pending</span>;
      case 'rejected': return <span className="status-rejected">✗ Rejected</span>;
      default: return <span>{status}</span>;
    }
  };

  const userReviewsForTool = (toolId) => {
    return myReviews.filter(r => r.tool_id === toolId && r.status === 'approved');
  };

  return (
    <div className="user-dashboard">
      <div className="dashboard-header">
        <h1>AI Tool Finder</h1>
        <p>Explore and review AI tools</p>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="dashboard-tabs">
        <button 
          className={`tab-btn ${!selectedTool ? 'active' : ''}`}
          onClick={() => setSelectedTool(null)}
        >
          Browse Tools
        </button>
        <button 
          className={`tab-btn`}
          onClick={() => {}}
        >
          My Reviews ({myReviews.length})
        </button>
      </div>

      <div className="dashboard-content">
        {!selectedTool ? (
          <>
            <div className="filter-section">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="🔍 Search tools..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="category-filter">
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <p className="filter-results">Found {filteredTools.length} tools</p>
            </div>

            <div className="tools-grid">
              {filteredTools.length === 0 ? (
                <p className="no-data">No tools found matching your criteria.</p>
              ) : (
                filteredTools.map(tool => (
                  <div key={tool.id} className="tool-card-user">
                    <div className="tool-header">
                      <h3>{tool.name}</h3>
                      <span className="category-badge">{tool.category}</span>
                    </div>
                    <p className="tool-description">{tool.description}</p>
                    <p className="tool-url"><a href={tool.url} target="_blank" rel="noopener noreferrer">Visit Tool →</a></p>
                    <button 
                      className="btn-review"
                      onClick={() => setSelectedTool(tool)}
                    >
                      Write Review
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="review-section-detail">
            <button className="btn-back" onClick={() => setSelectedTool(null)}>← Back to Tools</button>
            
            <div className="review-form-container">
              <h2>Write a Review for {selectedTool.name}</h2>
              
              <form onSubmit={handleSubmitReview}>
                <div className="form-group">
                  <label>Rating *</label>
                  <div className="rating-input">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        className={`star ${reviewForm.rating >= star ? 'active' : ''}`}
                        onClick={() => setReviewForm({...reviewForm, rating: star})}
                      >
                        ⭐
                      </button>
                    ))}
                    <span className="rating-value">{reviewForm.rating}/5</span>
                  </div>
                </div>

                <div className="form-group">
                  <label>Your Review *</label>
                  <textarea
                    placeholder="Share your experience with this tool..."
                    required
                    minLength="10"
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                  ></textarea>
                </div>

                <button type="submit" disabled={loading} className="btn-submit">
                  {loading ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>

              <div className="existing-reviews">
                <h3>Other User Reviews</h3>
                {userReviewsForTool(selectedTool.id).length === 0 ? (
                  <p className="no-data">No approved reviews yet for this tool.</p>
                ) : (
                  <div className="reviews-list">
                    {userReviewsForTool(selectedTool.id).map(review => (
                      <div key={review.id} className="review-item">
                        <div className="review-header-item">
                          <span className="rating">⭐ {review.rating}/5</span>
                          <span className="reviewer">{review.username}</span>
                        </div>
                        <p>{review.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {!selectedTool && (
        <div className="my-reviews-section">
          <h2>My Reviews</h2>
          {myReviews.length === 0 ? (
            <p className="no-data">You haven't written any reviews yet.</p>
          ) : (
            <div className="my-reviews-list">
              {myReviews.map(review => (
                <div key={review.id} className="my-review-card">
                  <div className="review-header-item">
                    <h4>{review.tool_name}</h4>
                    <div className="review-meta">
                      <span className="rating">⭐ {review.rating}/5</span>
                      {getReviewStatus(review.status)}
                    </div>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                  <p className="review-date">Submitted on {new Date(review.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
