
import { Link } from 'react-router-dom';

function ArchitectDashboard() {
  return (
    <div className="buyer-dashboard">
      <header className="dashboard-header">
        <h2>Build<span>Sense</span></h2>
        <div>
          <span>Architect Dashboard</span>
          <Link to="/" className="logout-btn">Logout</Link>
        </div>
      </header>

      <main className="dashboard-content">
        <h1>Welcome to Architect Dashboard!</h1>
        <p>Manage your architectural designs and client projects.</p>

        <div className="dashboard-cards">
          <div className="dashboard-card">
            <h3>My Designs</h3>
            <p>View and manage your architectural designs.</p>
          </div>

          <div className="dashboard-card">
            <h3>Client Requests</h3>
            <p>Review requests from property buyers.</p>
          </div>

          <div className="dashboard-card">
            <h3>Project Plans</h3>
            <p>Manage your building plans and project layouts.</p>
          </div>

          <div className="dashboard-card">
            <h3>My Profile</h3>
            <p>Manage your professional information.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ArchitectDashboard;
