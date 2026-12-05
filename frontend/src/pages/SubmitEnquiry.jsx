
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

function SubmitEnquiry() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const propertyId = searchParams.get('property_id');

  const [property, setProperty] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch selected property
  useEffect(() => {
    const fetchProperty = async () => {
      if (!propertyId) {
        alert('Please select a property first.');
        navigate('/buyer-dashboard/properties');
        return;
      }

      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/properties/search/`
        );

        const data = await response.json();

        if (!response.ok) {
          alert('Unable to load property details.');
          return;
        }

        const properties = Array.isArray(data)
          ? data
          : data.properties || [];

        const selectedProperty = properties.find(
          (item) => String(item.id) === String(propertyId)
        );

        if (!selectedProperty) {
          alert('Property not found or unavailable.');
          navigate('/buyer-dashboard/properties');
          return;
        }

        setProperty(selectedProperty);

      } catch (error) {
        console.error('Property fetch error:', error);
        alert('Unable to connect to the server.');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [propertyId, navigate]);

  // Submit enquiry
  const handleSubmit = async (e) => {
    e.preventDefault();

    const buyerId = localStorage.getItem('user_id');

    if (!buyerId) {
      alert('Please log in again.');
      navigate('/login');
      return;
    }

    if (!message.trim()) {
      alert('Please enter your enquiry message.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/enquiries/submit/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            buyer_id: buyerId,
            property_id: propertyId,
            message: message.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Unable to submit enquiry.');
        return;
      }

      alert('Your enquiry has been submitted successfully!');

      navigate('/buyer-dashboard');

    } catch (error) {
      console.error('Submit enquiry error:', error);
      alert('Unable to connect to the server.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="auth-page">
        Loading property details...
      </div>
    );
  }

  if (!property) {
    return (
      <div className="auth-page">
        Property not found.
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-logo">
          Build<span>Sense</span>
        </Link>

        <h2>Submit Property Enquiry</h2>

        <p>
          Contact the broker about this property.
        </p>

        {/* PROPERTY DETAILS */}
        <div className="dashboard-card">

          <h3>{property.title}</h3>

          <p>
            <strong>Location:</strong>{' '}
            {property.location}
          </p>

          <p>
            <strong>Property Type:</strong>{' '}
            {property.property_type}
          </p>

          <p>
            <strong>Price:</strong>{' '}
            ₹{Number(property.price).toLocaleString('en-IN')}
          </p>

        </div>

        {/* ENQUIRY FORM */}
        <form onSubmit={handleSubmit}>

          <label>Enquiry Message</label>

          <textarea
            rows="5"
            placeholder="Write your enquiry message here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />

          <button
            type="submit"
            className="primary-btn"
            disabled={submitting}
          >
            {submitting
              ? 'Submitting Enquiry...'
              : 'Submit Enquiry'}
          </button>

        </form>

        <Link
          to="/buyer-dashboard"
          className="back-home"
        >
          Back to Buyer Dashboard
        </Link>

      </div>
    </div>
  );
}

export default SubmitEnquiry;
