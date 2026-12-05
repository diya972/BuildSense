
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

function EditProperty() {
  const { propertyId } = useParams();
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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      const brokerId = localStorage.getItem('user_id');

      if (!brokerId) {
        alert('Please log in again.');
        navigate('/login');
        return;
      }

      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/properties/my-listings/?broker_id=${encodeURIComponent(brokerId)}`
        );

        const data = await response.json();

        if (!response.ok) {
          alert(data.message || 'Unable to load property.');
          return;
        }

        const property = data.properties.find(
          (item) => String(item.id) === String(propertyId)
        );

        if (!property) {
          alert('Property not found.');
          navigate('/broker-dashboard/my-listings');
          return;
        }

        setFormData({
          title: property.title,
          description: property.description,
          location: property.location,
          property_type: property.property_type,
          price: property.price,
          bedrooms: String(property.bedrooms),
          area: String(property.area),
        });

      } catch (error) {
        console.error('Fetch property error:', error);
        alert('Unable to connect to the server.');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [propertyId, navigate]);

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
      alert('Please log in again.');
      navigate('/login');
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/properties/edit/${propertyId}/`,
        {
          method: 'PUT',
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
        alert(data.message || 'Unable to update property.');
        return;
      }

      alert('Property updated successfully!');

      navigate('/broker-dashboard/my-listings');

    } catch (error) {
      console.error('Update property error:', error);
      alert('Unable to connect to the server.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="auth-page">Loading property details...</div>;
  }

  return (
    <div className="auth-page">
      <div className="auth-card add-property-card">

        <Link to="/" className="auth-logo">
          Build<span>Sense</span>
        </Link>

        <h2>Edit Property</h2>
        <p>Update your property listing details.</p>

        <form onSubmit={handleSubmit}>

          <label>Property Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            required
          />

          <label>Location</label>
          <input
            type="text"
            name="location"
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
            min="1"
            value={formData.price}
            onChange={handleChange}
            required
          />

          <label>Number of Bedrooms</label>
          <input
            type="number"
            name="bedrooms"
            min="0"
            value={formData.bedrooms}
            onChange={handleChange}
            required
          />

          <label>Property Area (sq. ft.)</label>
          <input
            type="number"
            name="area"
            min="1"
            value={formData.area}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            className="primary-btn"
            disabled={saving}
          >
            {saving ? 'Updating Property...' : 'Update Property'}
          </button>

        </form>

        <Link
          to="/broker-dashboard/my-listings"
          className="back-home"
        >
          Back to My Listings
        </Link>

      </div>
    </div>
  );
}

export default EditProperty;
