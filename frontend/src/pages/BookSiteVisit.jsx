
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import './BookSiteVisit.css';

function BookSiteVisit() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const propertyId = searchParams.get('property_id');
  const buyerId = localStorage.getItem('user_id');

  const [property, setProperty] = useState(null);
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        if (!propertyId) {
          setError('No property selected.');
          setLoading(false);
          return;
        }

        const response = await fetch(
          'http://127.0.0.1:8000/api/properties/search/'
        );

        const data = await response.json();

        if (!response.ok || data.status !== 'success') {
          throw new Error(data.message || 'Unable to load property.');
        }

        const selectedProperty = data.properties.find(
          item => String(item.id) === String(propertyId)
        );

        if (!selectedProperty) {
          setError('Property not found or no longer available.');
        } else {
          setProperty(selectedProperty);
        }
      } catch (err) {
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [propertyId]);

  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!buyerId) {
      alert('Please log in as a buyer first.');
      navigate('/login');
      return;
    }

    if (!visitDate || !visitTime) {
      alert('Please select a visit date and time.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/site-visits/submit/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            buyer_id: buyerId,
            property_id: propertyId,
            visit_date: visitDate,
            visit_time: visitTime,
            message: message,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || data.status !== 'success') {
        throw new Error(data.message || 'Booking request failed.');
      }

      alert('Site visit request submitted successfully!');
      navigate('/buyer-dashboard/my-site-visits');
    } catch (err) {
      alert(err.message || 'Unable to submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="site-visit-loading">Loading property...</div>;
  }

  if (error) {
    return (
      <div className="site-visit-error">
        <h2>{error}</h2>
        <Link to="/buyer-dashboard/properties">Back to Properties</Link>
      </div>
    );
  }

  return (
    <div className="site-visit-page">
      <header className="site-visit-header">
        <h2>Build<span>Sense</span></h2>
        <Link to="/buyer-dashboard" className="back-dashboard">
          Dashboard
        </Link>
      </header>

      <main className="site-visit-container">
        <div className="site-visit-heading">
          <span className="site-visit-label">PROPERTY VISIT</span>
          <h1>Book a Site Visit</h1>
          <p>Schedule a convenient time to visit your selected property.</p>
        </div>

        <div className="site-visit-property">
          <h3>{property.title}</h3>
          <p>📍 {property.location}</p>
          <p>Property Type: {property.property_type}</p>
          <h2>
            ₹{Number(property.price).toLocaleString('en-IN')}
          </h2>
        </div>

        <form className="site-visit-form" onSubmit={handleSubmit}>
          <h2>Visit Details</h2>

          <label>Preferred Visit Date</label>
          <input
            type="date"
            min={getToday()}
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            required
          />

          <label>Preferred Visit Time</label>
          <input
            type="time"
            value={visitTime}
            onChange={(e) => setVisitTime(e.target.value)}
            required
          />

          <label>Additional Message (Optional)</label>
          <textarea
            rows="4"
            placeholder="Write any additional information for the broker..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <button type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Visit Request'}
          </button>
        </form>
      </main>
    </div>
  );
}

export default BookSiteVisit;
