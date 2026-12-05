
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function MyEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyEnquiries = async () => {
      const buyerId = localStorage.getItem('user_id');

      if (!buyerId) {
        setError('Please log in again.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/enquiries/buyer/?buyer_id=${encodeURIComponent(buyerId)}`
        );

        const data = await response.json();

        if (!response.ok) {
          setError(data.message || 'Unable to load your enquiries.');
          return;
        }

        setEnquiries(data.enquiries || []);

      } catch (err) {
        console.error('Fetch buyer enquiries error:', err);
        setError('Unable to connect to the server.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyEnquiries();
  }, []);

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const pendingCount = enquiries.filter(
    (item) => item.status === 'pending'
  ).length;

  const respondedCount = enquiries.filter(
    (item) => item.status === 'responded'
  ).length;

  const closedCount = enquiries.filter(
    (item) => item.status === 'closed'
  ).length;

  return (
    <div className="buyer-dashboard">

      {/* HEADER */}
      <header className="dashboard-header">
        <h2>
          Build<span>Sense</span>
        </h2>

        <div>
          <span>My Enquiries</span>

          <Link
            to="/buyer-dashboard"
            className="logout-btn"
          >
            Dashboard
          </Link>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="dashboard-content">

        <h1>My Property Enquiries</h1>

        <p>
          Track your property enquiries and read responses from brokers.
        </p>

        {/* STATISTICS */}
        <div className="dashboard-cards">

          <div className="dashboard-card">
            <h3>Total Enquiries</h3>
            <h2>{enquiries.length}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Pending</h3>
            <h2>{pendingCount}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Responded</h3>
            <h2>{respondedCount}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Closed</h3>
            <h2>{closedCount}</h2>
          </div>

        </div>

        {/* LOADING */}
        {loading && (
          <p>Loading your enquiries...</p>
        )}

        {/* ERROR */}
        {!loading && error && (
          <p style={{ color: 'red' }}>
            {error}
          </p>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && enquiries.length === 0 && (
          <div className="dashboard-card">
            <h3>No Enquiries Yet</h3>
            <p>
              Your submitted property enquiries will appear here.
            </p>

            <Link
              to="/buyer-dashboard/properties"
              className="primary-btn"
            >
              Explore Properties
            </Link>
          </div>
        )}

        {/* ENQUIRY LIST */}
        {!loading && !error && enquiries.length > 0 && (

          <div className="dashboard-cards">

            {enquiries.map((enquiry) => (

              <div
                className="dashboard-card"
                key={enquiry.id}
              >

                <h3>{enquiry.property_title}</h3>

                <p>
                  <strong>Property Location:</strong>{' '}
                  {enquiry.property_location || 'Not available'}
                </p>

                <p>
                  <strong>Broker Name:</strong>{' '}
                  {enquiry.broker_name || 'Not available'}
                </p>

                <p>
                  <strong>Broker Email:</strong>{' '}
                  {enquiry.broker_email || 'Not available'}
                </p>

                <p>
                  <strong>Your Message:</strong>
                </p>

                <p>{enquiry.message}</p>

                <p>
                  <strong>Status:</strong>{' '}
                  {enquiry.status}
                </p>

                <p>
                  <strong>Submitted On:</strong>{' '}
                  {formatDate(enquiry.created_at)}
                </p>

                {/* BROKER RESPONSE */}
                <div
                  style={{
                    marginTop: '20px',
                    padding: '15px',
                    background: '#F7F5EF',
                    borderRadius: '10px',
                    textAlign: 'left',
                  }}
                >

                  <h3>Broker Response</h3>

                  {enquiry.broker_response ? (
                    <p>{enquiry.broker_response}</p>
                  ) : (
                    <p>
                      Waiting for the broker to respond to your enquiry.
                    </p>
                  )}

                </div>

              </div>

            ))}

          </div>

        )}

      </main>
    </div>
  );
}

export default MyEnquiries;
