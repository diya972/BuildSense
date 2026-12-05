
import { Link } from 'react-router-dom';

function BrokerDashboard() {
  return (
    <div className="buyer-dashboard">

      {/* HEADER */}
      <header className="dashboard-header">
        <h2>
          Build<span>Sense</span>
        </h2>

        <div>
          <span>Broker Dashboard</span>
          <Link to="/" className="logout-btn">
            Logout
          </Link>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="dashboard-content">

        <h1>Welcome to Broker Dashboard!</h1>

        <p>
          Manage your property listings and connect with buyers.
        </p>

        {/* DASHBOARD CARDS */}
        <div className="dashboard-cards">

          {/* MY PROPERTY LISTINGS */}
          <Link
            to="/broker-dashboard/my-listings"
            className="dashboard-card"
          >
            <h3>My Property Listings</h3>
            <p>View and manage your properties.</p>
            <span>View Listings →</span>
          </Link>

          {/* ADD NEW PROPERTY */}
          <Link
            to="/broker-dashboard/add-property"
            className="dashboard-card"
          >
            <h3>Add New Property</h3>
            <p>Create a new property listing.</p>
            <span>+ Add Property</span>
          </Link>

          {/* BUYER ENQUIRIES */}
          <Link
            to="/broker-dashboard/enquiries"
            className="dashboard-card"
            style={{
              textDecoration: 'none',
              color: 'inherit',
              cursor: 'pointer',
            }}
          >
            <h3>Buyer Enquiries</h3>
            <p>View enquiries from interested buyers.</p>
            <span>View Enquiries →</span>
          </Link>

          {/* SITE VISIT REQUESTS */}
          <Link
            to="/broker-dashboard/site-visits"
            className="dashboard-card"
            style={{
              textDecoration: 'none',
              color: 'inherit',
              cursor: 'pointer',
            }}
          >
            <h3>Site Visit Requests</h3>
            <p>View and manage property visit bookings from buyers.</p>
            <span>Manage Site Visits →</span>
          </Link>

          {/* REVENUE AND COMMISSION */}
          <div className="dashboard-card">
            <h3>Revenue & Commission</h3>
            <p>Monitor your earnings and commissions.</p>
          </div>

        </div>
      </main>
    </div>
  );
}

export default BrokerDashboard;
