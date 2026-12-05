
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import './App.css';

import ExploreProperties from './pages/ExploreProperties';
import BuyerDashboard from './pages/BuyerDashboard';
import BrokerDashboard from './pages/BrokerDashboard';
import ConstructionDashboard from './pages/ConstructionDashboard';
import ArchitectDashboard from './pages/ArchitectDashboard';

import heroImg from './assets/hero.png';

import Login from './pages/Login';
import Signup from './pages/Signup';
import SearchProperties from './pages/SearchProperties';
import PropertyResults from './pages/PropertyResults';
import ResidentialProperties from './pages/ResidentialProperties';
import AddProperty from './pages/AddProperty';
import MyPropertyListings from './pages/MyPropertyListings';
import EditProperty from './pages/EditProperty';
import BuyerEnquiries from './pages/BuyerEnquiries';
import SubmitEnquiry from './pages/SubmitEnquiry';
import MyEnquiries from './pages/MyEnquiries';
import BookSiteVisit from './pages/BookSiteVisit';
import MySiteVisits from './pages/MySiteVisits';
import BrokerSiteVisits from './pages/BrokerSiteVisits';

function Home() {
  return (
    <div className="app">

      <header className="navbar">
        <a href="#home" className="logo">
          Build<span>Sense</span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="nav-buttons">
          <Link to="/login" className="login-btn">Login</Link>
          <Link to="/signup" className="signup-btn">Sign Up</Link>
        </div>
      </header>

      <section className="hero-section" id="home">
        <div className="hero-content">
          <span className="section-tag">
            YOUR PROPERTY & CONSTRUCTION PARTNER
          </span>

          <h1>
            Build Smarter.
            <span>Invest Better.</span>
          </h1>

          <p>
            Discover properties, connect with trusted brokers,
            plan construction and manage your investments —
            all in one place.
          </p>

          <div className="hero-buttons">
            <Link to="/login" className="primary-btn">
              Explore Properties
            </Link>

            <Link to="/login" className="secondary-btn">
              Start Building
            </Link>
          </div>

          <div className="hero-features">
            <div>
              <h3>Smart</h3>
              <p>Property Search</p>
            </div>

            <div>
              <h3>Trusted</h3>
              <p>Professionals</p>
            </div>

            <div>
              <h3>Better</h3>
              <p>Investments</p>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <img src={heroImg} alt="BuildSense illustration" />
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-content">
          <span className="section-tag">ABOUT BUILDSENSE</span>

          <h2>
            Everything You Need to
            <span> Build Your Future</span>
          </h2>

          <p>
            BuildSense brings property buyers, trusted brokers
            and construction companies together on one platform.
            Whether you want to buy your dream home or build one
            from scratch, we make the journey easier.
          </p>

          <div className="about-points">
            <div>
              <h3>01</h3>
              <p>Discover Properties</p>
            </div>

            <div>
              <h3>02</h3>
              <p>Connect with Experts</p>
            </div>

            <div>
              <h3>03</h3>
              <p>Plan & Build Better</p>
            </div>
          </div>
        </div>
      </section>

      <section className="services-section" id="services">
        <div className="services-heading">
          <span className="section-tag">WHAT WE OFFER</span>

          <h2>
            Our <span>Services</span>
          </h2>

          <p>
            Everything you need for your property and
            construction journey in one place.
          </p>
        </div>

        <div className="services-grid">
          <div className="service-card">
            <div className="service-icon">⌂</div>
            <h3>Property Buying</h3>
            <p>
              Explore properties, compare options and
              find a home that matches your budget.
            </p>
          </div>

          <div className="service-card">
            <div className="service-icon">♙</div>
            <h3>Broker Connection</h3>
            <p>
              Connect with trusted brokers and get
              professional property assistance.
            </p>
          </div>

          <div className="service-card">
            <div className="service-icon">⌂</div>
            <h3>Construction Planning</h3>
            <p>
              Plan your construction, request quotations
              and track your building projects.
            </p>
          </div>

          <div className="service-card">
            <div className="service-icon">₹</div>
            <h3>Finance & Investment</h3>
            <p>
              Estimate construction costs, manage budgets
              and understand investment potential.
            </p>
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <span className="section-tag">GET IN TOUCH</span>

        <h2>
          Let's Build Something <span>Better</span>
        </h2>

        <p>
          Start your property or construction journey
          with BuildSense today.
        </p>

        <a href="mailto:info@buildsense.com" className="primary-btn">
          Contact Us
        </a>
      </section>

      <footer className="footer">
        <a href="#home" className="logo">
          Build<span>Sense</span>
        </a>

        <p>Build Smarter. Invest Better.</p>

        <p className="copyright">
          © 2026 BuildSense. All Rights Reserved.
        </p>
      </footer>

    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Buyer Dashboard */}
        <Route path="/buyer-dashboard" element={<BuyerDashboard />} />
        <Route
          path="/buyer-dashboard/properties"
          element={<ExploreProperties />}
        />
        <Route
          path="/buyer-dashboard/residential"
          element={<ResidentialProperties />}
        />
        <Route
          path="/buyer-dashboard/search"
          element={<SearchProperties />}
        />
        <Route
          path="/buyer-dashboard/results"
          element={<PropertyResults />}
        />

        {/* Broker Dashboard */}
        <Route
          path="/broker-dashboard"
          element={<BrokerDashboard />}
        />

        {/* Construction Dashboard */}
        <Route
          path="/construction-dashboard"
          element={<ConstructionDashboard />}
        />

        {/* Architect Dashboard */}
        <Route
          path="/architect-dashboard"
          element={<ArchitectDashboard />}
        />
        <Route path="/broker-dashboard/add-property" element={<AddProperty />} />

        <Route
          path="/broker-dashboard/my-listings"
          element={<MyPropertyListings />}
        />

        <Route
          path="/broker-dashboard/edit-property/:propertyId"
          element={<EditProperty />}
        />

        <Route
          path="/broker-dashboard/enquiries"
          element={<BuyerEnquiries />}
        />

        <Route
          path="/buyer-dashboard/submit-enquiry"
          element={<SubmitEnquiry />}
        />

        <Route
          path="/buyer-dashboard/my-enquiries"
          element={<MyEnquiries />}
        />
        
        <Route
          path="/buyer-dashboard/book-site-visit"
          element={<BookSiteVisit />}
        />

        <Route
          path="/buyer-dashboard/my-site-visits"
          element={<MySiteVisits />}
        />

        <Route
          path="/broker-dashboard/site-visits"
          element={<BrokerSiteVisits />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
