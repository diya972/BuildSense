import { Link } from 'react-router-dom';

function BuyerDashboard() {
  return (
    <div className="buyer-dashboard">
      <header className="dashboard-header">
        <h2>Build<span>Sense</span></h2>
        <div>
          <span>Buyer Dashboard</span>
          <Link to="/" className="logout-btn">Logout</Link>
        </div>
      </header>

      <main className="dashboard-content">
        <h1>Welcome to Your Dashboard!</h1>
        <p>Find your dream property and manage your property journey.</p>

        <div className="dashboard-cards">
          <Link to="/buyer-dashboard/properties" className="dashboard-card">
  <h3>Explore Properties</h3>
  <p>Discover properties that match your requirements.</p>
</Link>

          <div className="dashboard-card">
            <h3>Compare Properties</h3>
            <p>Compare property prices and features.</p>
          </div>

          <Link to="/buyer-dashboard/my-enquiries" className="dashboard-card">
            <h3>My Enquiries</h3>
            <p>View your property enquiries and broker responses.</p>
          </Link>

          <Link to="/buyer-dashboard/my-site-visits" className="dashboard-card">
            <h3>My Site Visits</h3>
            <p>View your visit bookings and broker confirmations.</p>
          </Link>

          <div className="dashboard-card">
            <h3>Construction Planning</h3>
            <p>Plan your future construction project.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default BuyerDashboard;