
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function AddProperty() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    property_type: '',
    price: '',
    bedrooms: '0',
    area: '',
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const brokerId = localStorage.getItem('user_id');

    if (!brokerId) {
      alert('Please log in again before adding a property.');
      navigate('/login');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/properties/add/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            broker_id: brokerId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Unable to add property.');
        return;
      }

      alert('Property added successfully!');

      setFormData({
        title: '',
        description: '',
        location: '',
        property_type: '',
        price: '',
        bedrooms: '0',
        area: '',
      });

      navigate('/broker-dashboard');
    } catch (error) {
      console.error('Add property error:', error);
      alert('Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card add-property-card">

        <Link to="/" className="auth-logo">
          Build<span>Sense</span>
        </Link>

        <h2>Add New Property</h2>
        <p>Enter the details of your property listing.</p>

        <form onSubmit={handleSubmit}>

          <label>Property Title</label>
          <input
            type="text"
            name="title"
            placeholder="Example: 3 BHK Luxury Apartment"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            placeholder="Describe your property..."
            value={formData.description}
            onChange={handleChange}
            rows="4"
            required
          />

          <label>Location</label>
          <input
            type="text"
            name="location"
            placeholder="Enter property location"
            value={formData.location}
            onChange={handleChange}
            required
          />

          <label>Property Type</label>
          <select
            name="property_type"
            value={formData.property_type}
            onChange={handleChange}
            required
          >
            <option value="">Select property type</option>
            <option value="House">House</option>
            <option value="Apartment">Apartment</option>
            <option value="Flat">Flat</option>
            <option value="Commercial">Commercial</option>
            <option value="Plot">Plot</option>
          </select>

          <label>Property Price (₹)</label>
          <input
            type="number"
            name="price"
            placeholder="Enter property price"
            min="1"
            value={formData.price}
            onChange={handleChange}
            required
          />

          <label>Number of Bedrooms</label>
          <input
            type="number"
            name="bedrooms"
            placeholder="Enter number of bedrooms"
            min="0"
            value={formData.bedrooms}
            onChange={handleChange}
            required
          />

          <label>Property Area (sq. ft.)</label>
          <input
            type="number"
            name="area"
            placeholder="Enter property area"
            min="1"
            value={formData.area}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
          >
            {loading ? 'Adding Property...' : 'Add Property'}
          </button>

        </form>

        <Link to="/broker-dashboard" className="back-home">
          Back to Broker Dashboard
        </Link>

      </div>
    </div>
  );
}

export default AddProperty;
