
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function MyPropertyListings() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch broker's properties
  useEffect(() => {
    const fetchProperties = async () => {
      const brokerId = localStorage.getItem('user_id');

      if (!brokerId) {
        setError('Please log in again to view your properties.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/properties/my-listings/?broker_id=${encodeURIComponent(brokerId)}`
        );

        const data = await response.json();

        if (!response.ok) {
          setError(data.message || 'Unable to load properties.');
          return;
        }

        setProperties(data.properties || []);

      } catch (err) {
        console.error('Fetch properties error:', err);
        setError('Unable to connect to the server.');
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  // Format property price
  const formatPrice = (price) => {
    return Number(price).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    });
  };

  // Delete property
  const handleDelete = async (propertyId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this property?'
    );

    if (!confirmDelete) return;

    const brokerId = localStorage.getItem('user_id');

    if (!brokerId) {
      alert('Please log in again.');
      return;
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/properties/delete/${propertyId}/`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            broker_id: brokerId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Unable to delete property.');
        return;
      }

      setProperties((prev) =>
        prev.filter((property) => property.id !== propertyId)
      );

      alert('Property deleted successfully!');

    } catch (error) {
      console.error('Delete property error:', error);
      alert('Unable to connect to the server.');
    }
  };

  // Update property status
  const handleStatusChange = async (propertyId, newStatus) => {
    const brokerId = localStorage.getItem('user_id');

    if (!brokerId) {
      alert('Please log in again.');
      return;
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/properties/update-status/${propertyId}/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            broker_id: brokerId,
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Unable to update property status.');
        return;
      }

      setProperties((prev) =>
        prev.map((property) =>
          property.id === propertyId
            ? { ...property, status: newStatus }
            : property
        )
      );

      alert('Property status updated successfully!');

    } catch (error) {
      console.error('Status update error:', error);
      alert('Unable to connect to the server.');
    }
  };

  return (
    <div className="buyer-dashboard">

      {/* HEADER */}
      <header className="dashboard-header">
        <h2>
          Build<span>Sense</span>
        </h2>

        <div>
          <span>My Property Listings</span>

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

        <h1>My Property Listings</h1>

        <p>
          View and manage all properties added by you.
        </p>

        {/* PROPERTY STATISTICS */}
        <div className="dashboard-cards">

          <div className="dashboard-card">
            <h3>Total Listings</h3>
            <h2>{properties.length}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Available</h3>
            <h2>
              {properties.filter(
                (p) => p.status === 'available'
              ).length}
            </h2>
          </div>

          <div className="dashboard-card">
            <h3>Sold</h3>
            <h2>
              {properties.filter(
                (p) => p.status === 'sold'
              ).length}
            </h2>
          </div>

          <div className="dashboard-card">
            <h3>Rented</h3>
            <h2>
              {properties.filter(
                (p) => p.status === 'rented'
              ).length}
            </h2>
          </div>

        </div>

        {/* ADD PROPERTY BUTTON */}
        <div style={{ margin: '25px 0' }}>
          <Link
            to="/broker-dashboard/add-property"
            className="primary-btn"
          >
            + Add New Property
          </Link>
        </div>

        {/* LOADING */}
        {loading && (
          <p>Loading your properties...</p>
        )}

        {/* ERROR */}
        {!loading && error && (
          <p style={{ color: 'red' }}>
            {error}
          </p>
        )}

        {/* EMPTY LIST */}
        {!loading && !error && properties.length === 0 && (
          <div className="dashboard-card">
            <h3>No Properties Found</h3>
            <p>You have not added any properties yet.</p>
          </div>
        )}

        {/* PROPERTY CARDS */}
        {!loading && !error && properties.length > 0 && (

          <div className="dashboard-cards">

            {properties.map((property) => (

              <div
                className="dashboard-card"
                key={property.id}
              >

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
                  {formatPrice(property.price)}
                </p>

                <p>
                  <strong>Bedrooms:</strong>{' '}
                  {property.bedrooms}
                </p>

                <p>
                  <strong>Area:</strong>{' '}
                  {property.area} sq. ft.
                </p>

                <p>
                  <strong>Status:</strong>
                </p>

                {/* PROPERTY STATUS DROPDOWN */}
                <select
                  value={property.status}
                  onChange={(e) =>
                    handleStatusChange(
                      property.id,
                      e.target.value
                    )
                  }
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid #ccc',
                    marginBottom: '12px',
                    width: '100%',
                  }}
                >
                  <option value="available">Available</option>
                  <option value="sold">Sold</option>
                  <option value="rented">Rented</option>
                </select>

                <p>{property.description}</p>

                {/* EDIT PROPERTY BUTTON */}
                <Link
                  to={`/broker-dashboard/edit-property/${property.id}`}
                  className="primary-btn"
                >
                  Edit Property
                </Link>

                {/* DELETE PROPERTY BUTTON */}
                <button
                  type="button"
                  className="primary-btn"
                  style={{
                    backgroundColor: '#a83232',
                    marginTop: '10px',
                    cursor: 'pointer',
                  }}
                  onClick={() => handleDelete(property.id)}
                >
                  Delete Property
                </button>

              </div>

            ))}

          </div>

        )}

      </main>
    </div>
  );
}

export default MyPropertyListings;
