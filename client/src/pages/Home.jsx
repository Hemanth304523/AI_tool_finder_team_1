import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import '../styles/home.css';
import '../assets/Backgroundimg.jpg';


const Home = () => {
  const navigate = useNavigate();
  const { token } = useAuth();

  const handleGetStarted = () => {
    if (token) {
      navigate('/dashboard');
    } else {
      navigate('/signup');
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>AI Tool Finder</h1>
          <p>Discover, explore, and review the best AI tools for your needs. Empowering developers and businesses worldwide.</p>
          <div className="hero-buttons">
            <button className="primary-btn" onClick={handleGetStarted}>
              {token ? 'Go to Dashboard' : 'Get Started'}
            </button>
            <button className="secondary-btn" onClick={() => navigate('/login')}>
              Login
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2>Why Choose AI Tool Finder?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🔍</div>
            <h3>Comprehensive Database</h3>
            <p>Explore a wide range of AI tools tailored to your specific needs and industry requirements.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⭐</div>
            <h3>User Reviews</h3>
            <p>Read honest reviews from real users to make informed decisions about which tools to adopt.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Admin Dashboard</h3>
            <p>Admins can efficiently manage tools, moderate reviews, and track user feedback.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔐</div>
            <h3>Secure & Trusted</h3>
            <p>Your data is protected with industry-standard security practices and encryption.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Fast & Reliable</h3>
            <p>Experience lightning-fast search and filtering across thousands of AI tools.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🌍</div>
            <h3>Community Driven</h3>
            <p>Join a community of developers and businesses sharing insights and best practices.</p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <h2>How It Works</h2>
        <div className="steps-container">
          <div className="step-card">
            <div className="step-number">1</div>
            <h3>Sign Up</h3>
            <p>Create your account and choose your role - user or admin.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step-card">
            <div className="step-number">2</div>
            <h3>Explore Tools</h3>
            <p>Browse our extensive database of AI tools by category.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step-card">
            <div className="step-number">3</div>
            <h3>Share Reviews</h3>
            <p>Write and read reviews from the community.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step-card">
            <div className="step-number">4</div>
            <h3>Make Decisions</h3>
            <p>Choose the perfect AI tool for your project.</p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stat-card">
          <div className="stat-number">500+</div>
          <p>AI Tools Listed</p>
        </div>
        <div className="stat-card">
          <div className="stat-number">10K+</div>
          <p>Active Users</p>
        </div>
        <div className="stat-card">
          <div className="stat-number">50K+</div>
          <p>Reviews</p>
        </div>
        <div className="stat-card">
          <div className="stat-number">24/7</div>
          <p>Support</p>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <h2>Popular Categories</h2>
        <div className="categories-grid">
          <div className="category-frame">
            <span className="category-icon">🤖</span>
            <h4>Machine Learning</h4>
            <p>AI tools for ML models and training</p>
          </div>
          <div className="category-frame">
            <span className="category-icon">📝</span>
            <h4>Text Generation</h4>
            <p>Language models and text tools</p>
          </div>
          <div className="category-frame">
            <span className="category-icon">🖼️</span>
            <h4>Image Processing</h4>
            <p>Vision and image manipulation</p>
          </div>
          <div className="category-frame">
            <span className="category-icon">🎵</span>
            <h4>Audio & Speech</h4>
            <p>Voice and sound processing</p>
          </div>
          <div className="category-frame">
            <span className="category-icon">📊</span>
            <h4>Data Analysis</h4>
            <p>Analytics and data tools</p>
          </div>
          <div className="category-frame">
            <span className="category-icon">🔧</span>
            <h4>Developer Tools</h4>
            <p>APIs and development platforms</p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits-section">
        <h2>For Different Users</h2>
        <div className="benefits-grid">
          <div className="benefit-card">
            <div className="benefit-header">👨‍💻 For Developers</div>
            <ul className="benefit-list">
              <li>Find production-ready AI tools</li>
              <li>Read technical reviews</li>
              <li>Compare API documentation</li>
              <li>Share your experiences</li>
            </ul>
          </div>
          <div className="benefit-card">
            <div className="benefit-header">🏢 For Businesses</div>
            <ul className="benefit-list">
              <li>Evaluate enterprise solutions</li>
              <li>Check pricing models</li>
              <li>Read case studies</li>
              <li>Make informed decisions</li>
            </ul>
          </div>
          <div className="benefit-card">
            <div className="benefit-header">👑 For Admins</div>
            <ul className="benefit-list">
              <li>Manage tool listings</li>
              <li>Moderate community reviews</li>
              <li>Track platform metrics</li>
              <li>Ensure quality standards</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <h2>Ready to Find Your Perfect AI Tool?</h2>
        <p>Join thousands of developers and businesses using AI Tool Finder</p>
        <div className="cta-buttons">
          <button className="cta-btn primary" onClick={handleGetStarted}>
            Start Exploring Now
          </button>
          <button className="cta-btn secondary" onClick={() => navigate('/login')}>
            Sign In
          </button>
        </div>
      </section>
    </div>
  );
};

export default Home;
