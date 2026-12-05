
import { useNavigate } from 'react-router-dom';

function ResidentialProperties() {
  const navigate = useNavigate();

  const handleExplore = (propertyType) => {
    console.log(`${propertyType} card clicked`);

    navigate('/buyer-dashboard/search', {
      state: {
        propertyType: propertyType,
      },
    });
  };

  const cardStyle = {
    textDecoration: 'none',
    color: 'inherit',
    cursor: 'pointer',
    pointerEvents: 'auto',
    position: 'relative',
    zIndex: 10,
  };

  return (
    <div className="buyer-dashboard">
      <header className="dashboard-header">
        <h2>
          Build<span>Sense</span>
        </h2>

        <div>
          <span>Residential Properties</span>

          <button
            className="logout-btn"
            onClick={() => navigate('/buyer-dashboard')}
          >
            Back
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <h1>Residential Properties</h1>

        <p>
          Explore houses, flats and apartments with BuildSense.
        </p>

        <div className="dashboard-cards">

          {/* Houses */}
          <div
            className="dashboard-card"
            style={cardStyle}
            role="button"
            tabIndex={0}
            onClick={() => handleExplore('House')}
          >
            <h3>Houses</h3>
            <p>Explore independent houses and villas.</p>
            <span>Explore Houses →</span>
          </div>

          {/* Flats */}
          <div
            className="dashboard-card"
            style={cardStyle}
            role="button"
            tabIndex={0}
            onClick={() => handleExplore('Flat')}
          >
            <h3>Flats</h3>
            <p>Find flats that match your requirements.</p>
            <span>Explore Flats →</span>
          </div>


{/* Apartments */}
<button
  type="button"
  className="dashboard-card apartment-card"
  onClick={() => {
    alert('Apartments button clicked!');
    navigate('/buyer-dashboard/search', {
      state: { propertyType: 'Apartment' },
    });
  }}
>
  <h3>Apartments</h3>
  <p>Discover residential apartment options.</p>
  <span>Explore Apartments →</span>
</button>


        </div>
      </main>
    </div>
  );
}

export default ResidentialProperties;
