import { Link } from "react-router-dom";

function LandingPage() {
  return (
    <div className="page-container">
      <header className="gov-header">
        <div className="container gov-header-inner">
          <div className="gov-brand">
            <h1>Municipal Complaint and Grievance Redressal System</h1>
            <p>Public Service Portal for Citizens </p>
          </div>
        </div>
      </header>

      <main className="hero">
        <div className="container hero-grid">
          <div className="card hero-card">
            <h2>Register and track public complaints easily</h2>
            <p>
              This portal helps citizens raise complaints, track progress,
              receive updates, and submit feedback after resolution. Officials
              can manage department complaints in a structured and transparent way.
            </p>

            <div className="quick-actions">
              <Link to="/citizen-login" className="btn btn-primary">
                Citizen Login with OTP
              </Link>
              <Link to="/staff-login" className="btn btn-secondary">
                Official Staff Login
              </Link>
            </div>
          </div>

          <div className="card panel-card">
            <h3 className="section-title">Services Available</h3>
            <div className="info-list">
              <div className="info-item">Register complaints by mobile OTP login</div>
              <div className="info-item">Track status using dashboard</div>
              <div className="info-item">Department-wise complaint handling</div>
              <div className="info-item">Escalation and approval workflow</div>
              <div className="info-item">Citizen feedback after resolution</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LandingPage;