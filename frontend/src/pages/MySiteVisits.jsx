
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './MySiteVisits.css';

function MySiteVisits() {
  const buyerId = localStorage.getItem('user_id');

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = async () => {
    try {
      if (!buyerId) {
        setError('Please log in as a buyer to view your bookings.');
        setLoading(false);
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:8000/api/site-visits/buyer/?buyer_id=${buyerId}`
      );

      const data = await response.json();

      if (!response.ok || data.status !== 'success') {
        throw new Error(data.message || 'Unable to load site visits.');
      }

      setBookings(data.bookings || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [buyerId]);

  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this site visit booking?'
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setError('');
      setSuccess('');

      const response = await fetch(
        `http://127.0.0.1:8000/api/site-visits/cancel/${bookingId}/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            buyer_id: buyerId
          })
        }
      );

      const data = await response.json();

      if (!response.ok || data.status !== 'success') {
        throw new Error(data.message || 'Unable to cancel booking.');
      }

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: 'cancelled' }
            : booking
        )
      );

      setSuccess('Site visit booking cancelled successfully!');
    } catch (err) {
      setError(err.message || 'Unable to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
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
      hour12: true
    });
  };

  const getStatusClass = (status) => {
    return `visit-status ${status}`;
  };

  return (
    <div className="my-site-visits-page">

      <header className="my-visits-header">
        <h2>Build<span>Sense</span></h2>

        <div>
          <span>My Site Visits</span>
          <Link to="/buyer-dashboard" className="my-visits-back">
            Dashboard
          </Link>
        </div>
      </header>

      <main className="my-visits-container">

        <div className="my-visits-heading">
          <span>PROPERTY MANAGEMENT</span>
          <h1>My Site Visits</h1>
          <p>Track your property visit requests and broker updates.</p>
        </div>

        <div className="visit-summary">
          <div className="visit-summary-card">
            <h3>{bookings.length}</h3>
            <p>Total Bookings</p>
          </div>

          <div className="visit-summary-card">
            <h3>{bookings.filter(b => b.status === 'pending').length}</h3>
            <p>Pending</p>
          </div>

          <div className="visit-summary-card">
            <h3>{bookings.filter(b => b.status === 'confirmed').length}</h3>
            <p>Confirmed</p>
          </div>

          <div className="visit-summary-card">
            <h3>{bookings.filter(b => b.status === 'completed').length}</h3>
            <p>Completed</p>
          </div>
        </div>

        {success && (
          <p style={{
            color: '#183D32',
            background: '#E6F2E9',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '15px'
          }}>
            {success}
          </p>
        )}

        {loading && (
          <p className="visits-message">Loading your bookings...</p>
        )}

        {!loading && error && (
          <p className="visits-error">{error}</p>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="no-visits">
            <h2>No Site Visits Yet</h2>
            <p>You have not submitted any site visit requests.</p>
            <Link to="/buyer-dashboard/properties">
              Explore Properties
            </Link>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <div className="visit-bookings-list">

            {bookings.map((booking) => (
              <div className="visit-booking-card" key={booking.id}>

                <div className="visit-booking-top">
                  <div>
                    <h2>{booking.property_title}</h2>
                    <p>📍 {booking.property_location}</p>
                  </div>

                  <span className={getStatusClass(booking.status)}>
                    {booking.status}
                  </span>
                </div>

                <div className="visit-booking-details">
                  <p>
                    <strong>Broker:</strong> {booking.broker_name}
                  </p>

                  <p>
                    <strong>Broker Email:</strong> {booking.broker_email}
                  </p>

                  <p>
                    <strong>Visit Date:</strong> {formatDate(booking.visit_date)}
                  </p>

                  <p>
                    <strong>Visit Time:</strong> {formatTime(booking.visit_time)}
                  </p>

                  <p>
                    <strong>Your Message:</strong> {booking.message || 'No message'}
                  </p>
                </div>

                {booking.broker_response && (
                  <div className="broker-visit-response">
                    <h3>Broker Response</h3>
                    <p>{booking.broker_response}</p>
                  </div>
                )}

                {!booking.broker_response && booking.status === 'pending' && (
                  <p className="waiting-response">
                    Waiting for broker confirmation.
                  </p>
                )}

                {(booking.status === 'pending' ||
                  booking.status === 'confirmed') && (
                  <button
                    type="button"
                    onClick={() => cancelBooking(booking.id)}
                    disabled={cancellingId === booking.id}
                    style={{
                      background: '#A63D40',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '11px 20px',
                      borderRadius: '7px',
                      cursor: cancellingId === booking.id
                        ? 'not-allowed'
                        : 'pointer',
                      opacity: cancellingId === booking.id ? 0.6 : 1,
                      marginTop: '15px',
                      fontWeight: '600'
                    }}
                  >
                    {cancellingId === booking.id
                      ? 'Cancelling...'
                      : 'Cancel Booking'}
                  </button>
                )}

              </div>
            ))}

          </div>
        )}

        <div className="my-visits-footer">
          <Link to="/buyer-dashboard">Back to Dashboard</Link>
        </div>

      </main>
    </div>
  );
}

export default MySiteVisits;
