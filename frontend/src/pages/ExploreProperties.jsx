
import { useNavigate } from 'react-router-dom';

function ExploreResidentialProperties() {
  const navigate = useNavigate();

  const handleExplore = (propertyType) => {
    navigate('/buyer-dashboard/search', {
      state: {
        propertyType: propertyType,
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

          <div
            className="dashboard-card"
            onClick={() => handleExplore('House')}
            style={{ cursor: 'pointer' }}
          >
            <h3>Houses</h3>
            <p>Explore independent houses and villas.</p>
            <span>Explore Houses →</span>
          </div>

          <div
            className="dashboard-card"
            onClick={() => handleExplore('Flat')}
            style={{ cursor: 'pointer' }}
          >
            <h3>Flats</h3>
            <p>Find flats that match your requirements.</p>
            <span>Explore Flats →</span>
          </div>

          <div
            className="dashboard-card"
            onClick={() => handleExplore('Apartment')}
            style={{ cursor: 'pointer' }}
          >
            <h3>Apartments</h3>
            <p>Discover residential apartment options.</p>
            <span>Explore Apartments →</span>
          </div>

        </div>
      </main>
    </div>
  );
}

export default ExploreResidentialProperties;
