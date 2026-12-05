
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

function SearchProperties() {
  const navigate = useNavigate();
  const routeLocation = useLocation();

  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minArea, setMinArea] = useState('');
  const [maxArea, setMaxArea] = useState('');

  // Receive property type from Residential Properties page
  useEffect(() => {
    if (routeLocation.state?.propertyType) {
      setPropertyType(routeLocation.state.propertyType);
    }
  }, [routeLocation.state]);

  const handleSearch = (e) => {
    e.preventDefault();

    if (
      minPrice && maxPrice &&
      Number(minPrice) > Number(maxPrice)
    ) {
      alert('Minimum budget cannot be greater than maximum budget.');
      return;
    }

    if (
      minArea && maxArea &&
      Number(minArea) > Number(maxArea)
    ) {
      alert('Minimum area cannot be greater than maximum area.');
      return;
    }

    navigate('/buyer-dashboard/results', {
      state: {
        location,
        propertyType,
        bedrooms,
        minPrice,
        maxPrice,
        minArea,
        maxArea,
      },
    });
  };

  return (
    <div className="buyer-dashboard">
      <header className="dashboard-header">
        <h2>
          Build<span>Sense</span>
        </h2>

        <div>
          <span>Search Properties</span>
          <Link
            to="/buyer-dashboard/properties"
            className="logout-btn"
          >
            Back
          </Link>
        </div>
      </header>

      <main className="dashboard-content">
        <h1>Find Your Dream Property</h1>

        <p>
          Use the filters below to find properties matching your needs.
        </p>

        <form
          className="property-search-form"
          onSubmit={handleSearch}
        >
          <label>Location</label>
          <input
            type="text"
            placeholder="Enter city or area"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          <label>Property Type</label>
          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            required
          >
            <option value="">Select Property Type</option>
            <option value="House">House</option>
            <option value="Apartment">Apartment</option>
            <option value="Flat">Flat</option>
            <option value="Commercial">Commercial</option>
            <option value="Plot">Plot</option>
          </select>

          <label>Bedrooms</label>
          <select
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
          >
            <option value="">Any Bedrooms</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4 BHK</option>
            <option value="5+">5+ BHK</option>
          </select>

          <label>Minimum Budget (₹)</label>
          <input
            type="number"
            placeholder="Enter minimum budget"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />

          <label>Maximum Budget (₹)</label>
          <input
            type="number"
            placeholder="Enter maximum budget"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />

          <label>Minimum Area (sq. ft.)</label>
          <input
            type="number"
            placeholder="Enter minimum area"
            min="0"
            value={minArea}
            onChange={(e) => setMinArea(e.target.value)}
          />

          <label>Maximum Area (sq. ft.)</label>
          <input
            type="number"
            placeholder="Enter maximum area"
            min="0"
            value={maxArea}
            onChange={(e) => setMaxArea(e.target.value)}
          />

          <button type="submit" className="primary-btn">
            Search Properties
          </button>
        </form>
      </main>
    </div>
  );
}

export default SearchProperties;
