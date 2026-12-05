
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function BuyerEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [replies, setReplies] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  // Fetch broker enquiries
  const fetchEnquiries = async () => {
    const brokerId = localStorage.getItem('user_id');

    if (!brokerId) {
      setError('Please log in again.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/enquiries/broker/?broker_id=${encodeURIComponent(brokerId)}`
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Unable to load enquiries.');
        return;
      }

      setEnquiries(data.enquiries || []);

      const savedReplies = {};

      (data.enquiries || []).forEach((item) => {
        savedReplies[item.id] = item.broker_response || '';
      });

      setReplies(savedReplies);

    } catch (err) {
      console.error('Fetch enquiries error:', err);
      setError('Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  // Handle reply input
  const handleReplyChange = (enquiryId, value) => {
    setReplies((previous) => ({
      ...previous,
      [enquiryId]: value,
    }));
  };

  // Submit broker reply
  const handleReplySubmit = async (enquiryId) => {
    const brokerId = localStorage.getItem('user_id');
    const replyMessage = replies[enquiryId]?.trim();

    if (!brokerId) {
      alert('Please log in again.');
      return;
    }

    if (!replyMessage) {
      alert('Please enter your reply.');
      return;
    }

    setSubmittingId(enquiryId);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/enquiries/respond/${enquiryId}/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            broker_id: brokerId,
            broker_response: replyMessage,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Unable to submit your reply.');
        return;
      }

      setEnquiries((previous) =>
        previous.map((item) =>
          item.id === enquiryId
            ? {
                ...item,
                status: 'responded',
                broker_response: data.broker_response,
              }
            : item
        )
      );

      alert('Your reply has been submitted successfully!');

    } catch (err) {
      console.error('Reply submission error:', err);
      alert('Unable to connect to the server.');
    } finally {
      setSubmittingId(null);
    }
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Enquiry statistics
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
          <span>Buyer Enquiries</span>

          <Link
            to="/broker-dashboard"
            className="logout-btn"
          >
            Dashboard
          </Link>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="dashboard-content">

        <h1>Buyer Enquiries</h1>

        <p>
          View enquiries received from buyers interested in your properties.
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
          <p>Loading buyer enquiries...</p>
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
            <h3>No Buyer Enquiries Yet</h3>
            <p>
              Enquiries submitted by buyers will appear here.
            </p>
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
                  <strong>Buyer Name:</strong>{' '}
                  {enquiry.buyer_name}
                </p>

                <p>
                  <strong>Email:</strong>{' '}
                  {enquiry.buyer_email}
                </p>

                <p>
                  <strong>Contact Number:</strong>{' '}
                  {enquiry.buyer_phone || 'Not provided'}
                </p>

                <p>
                  <strong>Enquiry Message:</strong>
                </p>

                <p>{enquiry.message}</p>

                <p>
                  <strong>Status:</strong>{' '}
                  {enquiry.status}
                </p>

                <p>
                  <strong>Received On:</strong>{' '}
                  {formatDate(enquiry.created_at)}
                </p>

                {/* EXISTING BROKER RESPONSE */}
                {enquiry.broker_response && (
                  <div>
                    <p>
                      <strong>Your Response:</strong>
                    </p>

                    <p>{enquiry.broker_response}</p>
                  </div>
                )}

                {/* REPLY FORM */}
                {enquiry.status !== 'closed' && (
                  <div style={{ marginTop: '20px' }}>

                    <h3>
                      {enquiry.broker_response
                        ? 'Update Your Reply'
                        : 'Reply to Buyer'}
                    </h3>

                    <textarea
                      rows="4"
                      placeholder="Write your response to the buyer..."
                      value={replies[enquiry.id] || ''}
                      onChange={(e) =>
                        handleReplyChange(
                          enquiry.id,
                          e.target.value
                        )
                      }
                      style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        marginTop: '10px',
                        resize: 'vertical',
                        boxSizing: 'border-box',
                      }}
                    />

                    <button
                      type="button"
                      className="primary-btn"
                      disabled={submittingId === enquiry.id}
                      onClick={() =>
                        handleReplySubmit(enquiry.id)
                      }
                      style={{ marginTop: '12px' }}
                    >
                      {submittingId === enquiry.id
                        ? 'Sending Reply...'
                        : enquiry.broker_response
                          ? 'Update Reply'
                          : 'Send Reply'}
                    </button>

                  </div>
                )}

              </div>

            ))}

          </div>

        )}

      </main>
    </div>
  );
}

export default BuyerEnquiries;
