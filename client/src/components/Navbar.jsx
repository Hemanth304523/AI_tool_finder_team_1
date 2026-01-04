import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useState } from "react";
import "../styles/navbar.css";

const Navbar = () => {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setShowMenu(false);
  };

  const handleChangePassword = () => {
    navigate("/change-password");
    setShowMenu(false);
  };

  return (
    <nav className="navbar">
      <div className="nav-logo">
        <Link to="/">🤖 AI Tool Finder</Link>
      </div>

      <div className="nav-actions">
        {!token ? (
          <>
            <Link to="/login" className="nav-btn login">Login</Link>
            <Link to="/signup" className="nav-btn signup">Sign Up</Link>
          </>
        ) : (
          <div className="user-menu">
            <div className="user-profile">
              <span className="user-role">
                {role === 'admin' ? '👨‍💼 Admin' : '👤 User'}
              </span>
              <button 
                className="menu-toggle"
                onClick={() => setShowMenu(!showMenu)}
              >
                ⋮
              </button>
            </div>
            
            {showMenu && (
              <div className="dropdown-menu">
                <button className="dropdown-item" onClick={handleChangePassword}>
                  🔐 Change Password
                </button>
                <button className="dropdown-item logout" onClick={handleLogout}>
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
