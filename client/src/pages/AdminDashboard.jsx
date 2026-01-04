import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import '../styles/dashboard.css';

const AdminDashboard = () => {
  const { token } = useAuth();
  const [tools, setTools] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [showAddTool, setShowAddTool] = useState(false);
  const [activeTab, setActiveTab] = useState('tools');
  const [editingTool, setEditingTool] = useState(null);
  const [newTool, setNewTool] = useState({
    name: '',
    description: '',
    category: '',
    url: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchTools();
    fetchReviews();
  }, [token]);

  const fetchTools = async () => {
    try {
      console.log('Fetching tools with token:', token?.substring(0, 20) + '...');
      const res = await fetch('http://localhost:8080/tools', {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
      });
      
      console.log('Fetch response status:', res.status);
      
      if (res.ok) {
        const data = await res.json();
        console.log('Tools fetched successfully:', data);
        setTools(data);
      } else {
        const errorText = await res.text();
        console.error('Error response from server:', res.status, errorText);
        setError(`Failed to fetch tools: ${res.status}`);
      }
    } catch (err) {
      console.error('Error fetching tools:', err);
      setError(`Network error: ${err.message}`);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await fetch('http://localhost:8080/reviews', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const handleAddTool = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const url = editingTool ? `http://localhost:8080/tools/${editingTool.id}` : 'http://localhost:8080/tools';
      const method = editingTool ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newTool),
      });

      if (res.ok) {
        const savedTool = await res.json();
        console.log('Tool saved:', savedTool);
        setSuccess(editingTool ? 'Tool updated successfully!' : 'Tool added successfully!');
        setNewTool({ name: '', description: '', category: '', url: '' });
        setEditingTool(null);
        setShowAddTool(false);
        
        // Fetch tools immediately and show success
        try {
          const toolsRes = await fetch('http://localhost:8080/tools', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (toolsRes.ok) {
            const updatedTools = await toolsRes.json();
            console.log('Updated tools list:', updatedTools);
            setTools(updatedTools);
          }
        } catch (fetchErr) {
          console.error('Error fetching updated tools:', fetchErr);
        }
        
        setTimeout(() => {
          setSuccess('');
        }, 2000);
      } else {
        const errorData = await res.text();
        console.error('Backend error:', res.status, errorData);
        setError(`Failed to save tool. Server returned: ${res.status}`);
      }
    } catch (err) {
      console.error('Error adding/updating tool:', err);
      setError(`Network error: ${err.message}`);
    }
    setLoading(false);
  };

  const handleEditTool = (tool) => {
    setEditingTool(tool);
    setNewTool({
      name: tool.name,
      description: tool.description,
      category: tool.category,
      url: tool.url,
    });
    setShowAddTool(true);
  };

  const handleDeleteTool = async (id) => {
    if (window.confirm('Are you sure you want to delete this tool?')) {
      try {
        const res = await fetch(`http://localhost:8080/tools/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setSuccess('Tool deleted successfully!');
          setTimeout(() => {
            fetchTools();
            setSuccess('');
          }, 1000);
        }
      } catch (err) {
        console.error('Error deleting tool:', err);
        setError('Failed to delete tool');
      }
    }
  };

  const handleUpdateReview = async (reviewId, newStatus) => {
    try {
      const res = await fetch(`http://localhost:8080/reviews/${reviewId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setSuccess(`Review ${newStatus}!`);
        setTimeout(() => {
          fetchReviews();
          setSuccess('');
        }, 1000);
      }
    } catch (err) {
      console.error('Error updating review:', err);
      setError('Failed to update review');
    }
  };

  const getReviewsByStatus = (status) => {
    return reviews.filter(r => r.status === status);
  };

  const formatUrl = (url) => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.replace('www.', '');
    } catch {
      return url.substring(0, 30) + '...';
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Manage AI Tools and User Reviews</p>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="dashboard-tabs">
        <button 
          className={`tab-btn ${activeTab === 'tools' ? 'active' : ''}`}
          onClick={() => setActiveTab('tools')}
        >
          Tools Management
        </button>
        <button 
          className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          Review Management
        </button>
      </div>

      {activeTab === 'tools' && (
        <div className="dashboard-content">
          <div className="content-header">
            <h2>AI Tools ({tools.length})</h2>
            <div style={{display: 'flex', gap: '10px'}}>
              <button 
                className="btn-primary"
                onClick={() => editingTool ? resetForm() : setShowAddTool(!showAddTool)}
              >
                {showAddTool ? 'Cancel' : '+ Add New Tool'}
              </button>
              <button 
                className="btn-primary"
                onClick={fetchTools}
                style={{background: '#666'}}
              >
                ↻ Refresh
              </button>
            </div>
          </div>

          {showAddTool && (
            <form className="add-tool-form" onSubmit={handleAddTool}>
              <h3>{editingTool ? 'Edit Tool' : 'Add New Tool'}</h3>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Tool Name"
                  required
                  value={newTool.name}
                  onChange={(e) => setNewTool({...newTool, name: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Category"
                  required
                  value={newTool.category}
                  onChange={(e) => setNewTool({...newTool, category: e.target.value})}
                />
              </div>
              <textarea
                placeholder="Description"
                required
                value={newTool.description}
                onChange={(e) => setNewTool({...newTool, description: e.target.value})}
              ></textarea>
              <input
                type="url"
                placeholder="Tool URL"
                required
                value={newTool.url}
                onChange={(e) => setNewTool({...newTool, url: e.target.value})}
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Saving...' : editingTool ? 'Update Tool' : 'Add Tool'}
              </button>
            </form>
          )}

          <div className="tools-grid">
            {tools.length === 0 ? (
              <p className="no-data">No tools added yet. Add your first tool!</p>
            ) : (
              tools.map(tool => (
                <div key={tool.id} className="tool-card">
                  <div className="tool-header">
                    <h3>{tool.name}</h3>
                    <span className="category-badge">{tool.category}</span>
                  </div>
                  <p className="tool-description">{tool.description}</p>
                  <p className="tool-url">
                    <strong>URL:</strong> 
                    <a href={tool.url} target="_blank" rel="noopener noreferrer" title={tool.url}>
                      {formatUrl(tool.url)}
                    </a>
                  </p>
                  <div className="tool-actions">
                    <button className="btn-edit" onClick={() => handleEditTool(tool)}>Edit</button>
                    <button className="btn-delete" onClick={() => handleDeleteTool(tool.id)}>Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="dashboard-content">
          <h2>Review Management</h2>
          
          <div className="reviews-container">
            <div className="review-section">
              <h3 className="section-title pending">Pending Reviews ({getReviewsByStatus('pending').length})</h3>
              <div className="reviews-list">
                {getReviewsByStatus('pending').length === 0 ? (
                  <p className="no-data">No pending reviews</p>
                ) : (
                  getReviewsByStatus('pending').map(review => (
                    <div key={review.id} className="review-card pending-card">
                      <div className="review-header">
                        <h4>{review.tool_name}</h4>
                        <span className="rating">⭐ {review.rating}/5</span>
                      </div>
                      <p className="review-text">{review.comment}</p>
                      <p className="review-user">By: {review.username}</p>
                      <div className="review-actions">
                        <button className="btn-approve" onClick={() => handleUpdateReview(review.id, 'approved')}>Approve</button>
                        <button className="btn-reject" onClick={() => handleUpdateReview(review.id, 'rejected')}>Reject</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="review-section">
              <h3 className="section-title approved">Approved Reviews ({getReviewsByStatus('approved').length})</h3>
              <div className="reviews-list">
                {getReviewsByStatus('approved').length === 0 ? (
                  <p className="no-data">No approved reviews</p>
                ) : (
                  getReviewsByStatus('approved').map(review => (
                    <div key={review.id} className="review-card approved-card">
                      <div className="review-header">
                        <h4>{review.tool_name}</h4>
                        <span className="rating">⭐ {review.rating}/5</span>
                      </div>
                      <p className="review-text">{review.comment}</p>
                      <p className="review-user">By: {review.username}</p>
                      <button className="btn-reject" onClick={() => handleUpdateReview(review.id, 'pending')}>Move to Pending</button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="review-section">
              <h3 className="section-title rejected">Rejected Reviews ({getReviewsByStatus('rejected').length})</h3>
              <div className="reviews-list">
                {getReviewsByStatus('rejected').length === 0 ? (
                  <p className="no-data">No rejected reviews</p>
                ) : (
                  getReviewsByStatus('rejected').map(review => (
                    <div key={review.id} className="review-card rejected-card">
                      <div className="review-header">
                        <h4>{review.tool_name}</h4>
                        <span className="rating">⭐ {review.rating}/5</span>
                      </div>
                      <p className="review-text">{review.comment}</p>
                      <p className="review-user">By: {review.username}</p>
                      <button className="btn-approve" onClick={() => handleUpdateReview(review.id, 'approved')}>Approve</button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
