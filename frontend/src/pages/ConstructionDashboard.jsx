
import { Link } from 'react-router-dom';

function ConstructionDashboard() {
  return (
    <div className="buyer-dashboard">
      <header className="dashboard-header">
        <h2>Build<span>Sense</span></h2>
        <div>
          <span>Construction Dashboard</span>
          <Link to="/" className="logout-btn">Logout</Link>
        </div>
      </header>

      <main className="dashboard-content">
        <h1>Welcome to Construction Dashboard!</h1>
        <p>Manage construction projects, quotations and client requests.</p>

        <div className="dashboard-cards">
          <div className="dashboard-card">
            <h3>Buyer Requests</h3>
            <p>View construction requests from buyers.</p>
          </div>

          <div className="dashboard-card">
            <h3>Manage Quotations</h3>
            <p>Create and manage project quotations.</p>
          </div>

          <div className="dashboard-card">
            <h3>Project Tracking</h3>
            <p>Monitor ongoing construction projects.</p>
          </div>

          <div className="dashboard-card">
            <h3>Payments & Revenue</h3>
            <p>Manage project payments and revenue.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ConstructionDashboard;
