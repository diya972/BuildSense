
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './BrokerSiteVisits.css';

function BrokerSiteVisits() {
  const brokerId = localStorage.getItem('user_id');

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [responses, setResponses] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  const fetchBookings = async () => {
    try {
      if (!brokerId) {
        setError('Please log in as a broker.');
        setLoading(false);
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:8000/api/site-visits/broker/?broker_id=${brokerId}`
      );

      const data = await response.json();

      if (!response.ok || data.status !== 'success') {
        throw new Error(data.message || 'Unable to load site visits.');
      }

      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [brokerId]);

  const updateBooking = async (bookingId, status) => {
    const brokerResponse = responses[bookingId] || '';

    if (!brokerId) {
      alert('Please log in as a broker.');
      return;
    }

    setUpdatingId(bookingId);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/site-visits/update/${bookingId}/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            broker_id: brokerId,
            status: status,
            broker_response: brokerResponse,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || data.status !== 'success') {
        throw new Error(data.message || 'Unable to update booking.');
      }

      alert(`Booking ${status} successfully!`);

      await fetchBookings();

    } catch (err) {
      alert(err.message || 'Something went wrong.');
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (time) => {
    if (!time) return 'Not available';

    const [hours, minutes] = time.split(':');
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className="broker-site-visits-page">

      <header className="broker-visits-header">
        <h2>Build<span>Sense</span></h2>

        <div>
          <span>Broker Site Visits</span>
          <Link to="/broker-dashboard" className="broker-visits-back">
            Dashboard
          </Link>
        </div>
      </header>

      <main className="broker-visits-container">

        <div className="broker-visits-heading">
          <span>BOOKING MANAGEMENT</span>
          <h1>Site Visit Requests</h1>
          <p>Manage and respond to buyer property visit requests.</p>
        </div>

        <div className="broker-visits-summary">

          <div>
            <h3>{bookings.length}</h3>
            <p>Total Requests</p>
          </div>

          <div>
            <h3>{bookings.filter(b => b.status === 'pending').length}</h3>
            <p>Pending</p>
          </div>

          <div>
            <h3>{bookings.filter(b => b.status === 'confirmed').length}</h3>
            <p>Confirmed</p>
          </div>

          <div>
            <h3>{bookings.filter(b => b.status === 'completed').length}</h3>
            <p>Completed</p>
          </div>

        </div>

        {loading && <p>Loading site visit requests...</p>}

        {!loading && error && (
          <p className="broker-visits-error">{error}</p>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="no-broker-visits">
            <h2>No Site Visit Requests</h2>
            <p>There are no buyer booking requests yet.</p>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <div className="broker-visits-list">

            {bookings.map((booking) => (
              <div className="broker-visit-card" key={booking.id}>

                <div className="broker-visit-title">
                  <div>
                    <h2>{booking.property_title}</h2>
                    <p>📍 {booking.property_location}</p>
                  </div>

                  <span className={`broker-visit-status ${booking.status}`}>
                    {booking.status}
                  </span>
                </div>

                <div className="broker-visit-details">

                  <p><strong>Buyer:</strong> {booking.buyer_name}</p>
                  <p><strong>Email:</strong> {booking.buyer_email}</p>
                  <p><strong>Phone:</strong> {booking.buyer_phone || 'Not available'}</p>
                  <p><strong>Visit Date:</strong> {formatDate(booking.visit_date)}</p>
                  <p><strong>Visit Time:</strong> {formatTime(booking.visit_time)}</p>
                  <p><strong>Buyer Message:</strong> {booking.message || 'No message'}</p>

                </div>

                {booking.broker_response && (
                  <div className="existing-visit-response">
                    <strong>Your Previous Response:</strong>
                    <p>{booking.broker_response}</p>
                  </div>
                )}

                {booking.status === 'pending' && (
                  <div className="broker-visit-actions">

                    <label>Response to Buyer</label>

                    <textarea
                      rows="3"
                      placeholder="Write a confirmation or rejection message..."
                      value={responses[booking.id] || ''}
                      onChange={(e) =>
                        setResponses({
                          ...responses,
                          [booking.id]: e.target.value,
                        })
                      }
                    />

                    <div className="broker-visit-buttons">

                      <button
                        type="button"
                        disabled={updatingId === booking.id}
                        onClick={() => updateBooking(booking.id, 'confirmed')}
                      >
                        {updatingId === booking.id ? 'Updating...' : 'Confirm Booking'}
                      </button>

                      <button
                        type="button"
                        className="reject-visit-btn"
                        disabled={updatingId === booking.id}
                        onClick={() => updateBooking(booking.id, 'rejected')}
                      >
                        Reject Booking
                      </button>

                    </div>
                  </div>
                )}

                {booking.status === 'confirmed' && (
                  <button
                    type="button"
                    className="complete-visit-btn"
                    disabled={updatingId === booking.id}
                    onClick={() => updateBooking(booking.id, 'completed')}
                  >
                    Mark as Completed
                  </button>
                )}

              </div>
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default BrokerSiteVisits;
