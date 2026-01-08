import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import '../styles/auth.css';

const Signup = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);

    try {
      const signupRes = await fetch("http://localhost:8080/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          email,
          first_name: firstName,
          last_name: lastName,
          password,
          role,
        }),
      });

      if (!signupRes.ok) {
        const data = await signupRes.json();
        setError(data.detail || "Signup failed. Please try again.");
        setLoading(false);
        return;
      }

      // Auto login after signup
      const loginRes = await fetch("http://localhost:8080/auth/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          username,
          password,
        }),
      });

      if (loginRes.ok) {
        const data = await loginRes.json();
        login(data.access_token);

        const payload = JSON.parse(atob(data.access_token.split(".")[1]));
        const userRole = payload.role.toLowerCase();

        navigate(userRole === "admin" ? "/admin" : "/user");
      } else {
        setError("Signup successful but auto-login failed. Please login manually.");
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSignup}>
        <h2>Create Account</h2>
        <p className="login-subtitle">Join AI Tool Finder today</p>

        {error && <div className="error-message">{error}</div>}

        <div className="form-group">
          <label>Username *</label>
          <input
            type="text"
            placeholder="Choose a unique username"
            required
            minLength="3"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Email *</label>
          <input
            type="email"
            placeholder="Enter your email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>First Name *</label>
            <input
              type="text"
              placeholder="First name"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Last Name *</label>
            <input
              type="text"
              placeholder="Last name"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Password *</label>
          <input
            type="password"
            placeholder="At least 6 characters"
            required
            minLength="6"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Confirm Password *</label>
          <input
            type="password"
            placeholder="Confirm your password"
            required
            minLength="6"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Account Type *</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="user">User (Browse & Review Tools)</option>
            <option value="admin">Admin (Manage Tools & Reviews)</option>
          </select>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Creating Account..." : "Sign Up"}
        </button>

        <p className="login-footer">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </form>
    </div>
  );
};

export default Signup;
