
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

function PropertyResults() {
  const { state } = useLocation();

  const filters = state || {};

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProperties, setSelectedProperties] = useState([]);

  // Fetch properties from Django
  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams();

        if (filters.location) params.append('location', filters.location);
        if (filters.propertyType) params.append('propertyType', filters.propertyType);
        if (filters.bedrooms) params.append('bedrooms', filters.bedrooms);
        if (filters.minPrice) params.append('minPrice', filters.minPrice);
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
        if (filters.minArea) params.append('minArea', filters.minArea);
        if (filters.maxArea) params.append('maxArea', filters.maxArea);

        const response = await fetch(
          `http://127.0.0.1:8000/api/properties/search/?${params.toString()}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to fetch properties.');
        }

        const propertyList = Array.isArray(data)
          ? data
          : data.properties || [];

        setProperties(propertyList);

      } catch (err) {
        console.error('Property search error:', err);
        setError(err.message || 'Unable to connect to the server.');
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [
    filters.location,
    filters.propertyType,
    filters.bedrooms,
    filters.minPrice,
    filters.maxPrice,
    filters.minArea,
    filters.maxArea
  ]);

  // Format price
  const formatPrice = (price) => {
    return Number(price).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    });
  };

  // Add or remove property from comparison
  const toggleCompare = (property) => {
    setSelectedProperties((previous) => {
      const alreadySelected = previous.some(
        (item) => item.id === property.id
      );

      if (alreadySelected) {
        return previous.filter((item) => item.id !== property.id);
      }

      if (previous.length >= 3) {
        alert('You can compare a maximum of 3 properties.');
        return previous;
      }

      return [...previous, property];
    });
  };

  // Find lowest-priced property
  const lowestPrice = selectedProperties.length > 0
    ? Math.min(...selectedProperties.map(
        (property) => Number(property.price)
      ))
    : null;

  return (
    <div className="buyer-dashboard">

      {/* HEADER */}
      <header className="dashboard-header">
        <h2>Build<span>Sense</span></h2>

        <div>
          <span>Property Results</span>

          <Link to="/buyer-dashboard/search" className="logout-btn">
            Back to Search
          </Link>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="dashboard-content">

        <h1>Property Search Results</h1>
        <p>Find and compare properties that match your requirements.</p>

        {/* SEARCH FILTERS */}
        <div className="dashboard-cards">

          <div className="dashboard-card">
            <h3>Location</h3>
            <p>{filters.location || 'Any Location'}</p>
          </div>

          <div className="dashboard-card">
            <h3>Property Type</h3>
            <p>{filters.propertyType || 'Any Type'}</p>
          </div>

          <div className="dashboard-card">
            <h3>Bedrooms</h3>
            <p>{filters.bedrooms || 'Any Bedrooms'}</p>
          </div>

          <div className="dashboard-card">
            <h3>Minimum Budget</h3>
            <p>
              {filters.minPrice
                ? formatPrice(filters.minPrice)
                : 'Not specified'}
            </p>
          </div>

          <div className="dashboard-card">
            <h3>Maximum Budget</h3>
            <p>
              {filters.maxPrice
                ? formatPrice(filters.maxPrice)
                : 'Not specified'}
            </p>
          </div>

          <div className="dashboard-card">
            <h3>Minimum Area</h3>
            <p>{filters.minArea || 'Not specified'} sq. ft.</p>
          </div>

          <div className="dashboard-card">
            <h3>Maximum Area</h3>
            <p>{filters.maxArea || 'Not specified'} sq. ft.</p>
          </div>

        </div>

        {/* LOADING */}
        {loading && <p>Searching properties...</p>}

        {/* ERROR */}
        {!loading && error && (
          <p style={{ color: 'red' }}>{error}</p>
        )}

        {/* NO RESULTS */}
        {!loading && !error && properties.length === 0 && (
          <div className="dashboard-card">
            <h3>No Properties Found</h3>
            <p>No properties match your selected search requirements.</p>

            <Link to="/buyer-dashboard/search" className="primary-btn">
              Search Again
            </Link>
          </div>
        )}

        {/* PROPERTY RESULTS */}
        {!loading && !error && properties.length > 0 && (
          <>
            <h2>Available Properties ({properties.length})</h2>

            <p>
              Select up to 3 properties to compare their features.
            </p>

            <div className="dashboard-cards">

              {properties.map((property) => {
                const isSelected = selectedProperties.some(
                  (item) => item.id === property.id
                );

                return (
                  <div className="dashboard-card" key={property.id}>

                    <h3>{property.title}</h3>

                    <p>
                      <strong>Location:</strong> {property.location}
                    </p>

                    <p>
                      <strong>Property Type:</strong> {property.property_type}
                    </p>

                    <p>
                      <strong>Price:</strong> {formatPrice(property.price)}
                    </p>

                    <p>
                      <strong>Bedrooms:</strong> {property.bedrooms}
                    </p>

                    <p>
                      <strong>Area:</strong> {property.area} sq. ft.
                    </p>

                    <p>{property.description}</p>

                    {/* COMPARE CHECKBOX */}
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      margin: '15px 0',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleCompare(property)}
                        disabled={
                          !isSelected && selectedProperties.length >= 3
                        }
                      />
                      Add to Compare
                    </label>

                    {/* SEND ENQUIRY */}
                    <Link
                      to={`/buyer-dashboard/submit-enquiry?property_id=${property.id}`}
                      className="primary-btn"
                    >
                      Send Enquiry
                    </Link>

                    {/* BOOK SITE VISIT */}
                    <Link
                      to={`/buyer-dashboard/book-site-visit?property_id=${property.id}`}
                      className="primary-btn"
                      style={{ marginLeft: '10px' }}
                    >
                      Book Site Visit
                    </Link>

                  </div>
                );
              })}

            </div>
          </>
        )}

        {/* PROPERTY COMPARISON */}
        {selectedProperties.length > 0 && (
          <section style={{
            marginTop: '40px',
            padding: '25px',
            background: '#FFFFFF',
            borderRadius: '15px',
            border: '1px solid #E5DDCF',
            overflowX: 'auto'
          }}>

            <h2 style={{ color: '#183D32' }}>
              Property Comparison
            </h2>

            <p>
              Selected Properties: {selectedProperties.length} / 3
            </p>

            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              minWidth: '600px',
              textAlign: 'center'
            }}>

              <thead>
                <tr style={{ background: '#183D32', color: '#FFFFFF' }}>
                  <th style={cellStyle}>Features</th>

                  {selectedProperties.map((property) => (
                    <th key={property.id} style={cellStyle}>
                      {property.title}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>

                <tr>
                  <td style={cellStyle}><strong>Location</strong></td>
                  {selectedProperties.map((p) => (
                    <td key={p.id} style={cellStyle}>{p.location}</td>
                  ))}
                </tr>

                <tr>
                  <td style={cellStyle}><strong>Property Type</strong></td>
                  {selectedProperties.map((p) => (
                    <td key={p.id} style={cellStyle}>{p.property_type}</td>
                  ))}
                </tr>

                <tr>
                  <td style={cellStyle}><strong>Price</strong></td>
                  {selectedProperties.map((p) => (
                    <td
                      key={p.id}
                      style={{
                        ...cellStyle,
                        background: Number(p.price) === lowestPrice
                          ? '#E6F2E9'
                          : '#FFFFFF',
                        fontWeight: 'bold'
                      }}
                    >
                      {formatPrice(p.price)}
                      {Number(p.price) === lowestPrice && (
                        <p style={{ color: '#183D32' }}>
                          Lowest Price
                        </p>
                      )}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td style={cellStyle}><strong>Bedrooms</strong></td>
                  {selectedProperties.map((p) => (
                    <td key={p.id} style={cellStyle}>{p.bedrooms}</td>
                  ))}
                </tr>

                <tr>
                  <td style={cellStyle}><strong>Area</strong></td>
                  {selectedProperties.map((p) => (
                    <td key={p.id} style={cellStyle}>
                      {p.area} sq. ft.
                    </td>
                  ))}
                </tr>

                <tr>
                  <td style={cellStyle}><strong>Action</strong></td>
                  {selectedProperties.map((p) => (
                    <td key={p.id} style={cellStyle}>
                      <button
                        onClick={() => toggleCompare(p)}
                        style={{
                          background: '#A63D40',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '9px 14px',
                          cursor: 'pointer'
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  ))}
                </tr>

              </tbody>
            </table>

            <button
              onClick={() => setSelectedProperties([])}
              style={{
                marginTop: '20px',
                padding: '11px 20px',
                background: '#183D32',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '7px',
                cursor: 'pointer'
              }}
            >
              Clear Comparison
            </button>

          </section>
        )}

        <div style={{ marginTop: '25px' }}>
          <Link to="/buyer-dashboard" className="primary-btn">
            Back to Dashboard
          </Link>
        </div>

      </main>
    </div>
  );
}

const cellStyle = {
  padding: '15px',
  border: '1px solid #E5DDCF'
};

export default PropertyResults;
