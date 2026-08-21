import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* Logo */}
        <div className="navbar-logo">
          <span className="logo-icon">🚨</span>
          <span>Disaster<span className="logo-highlight">Response</span></span>
        </div>

        {/* Navigation Links */}
        <div className="navbar-links">
          <a href="#search">Search</a>
          <a href="#incidents">Incidents</a>
          <a href="#notification">Notification</a>
          <a href="#responder">Responder</a>
        </div>

        {/* Right Side */}
        <div className="navbar-actions">
          <button className="notification-btn">
            🔔
          </button>

          <button className="emergency-btn">
            Emergency
          </button>

          <div className="profile">
            <div className="profile-avatar">A</div>
            <span>Admin</span>
          </div>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;