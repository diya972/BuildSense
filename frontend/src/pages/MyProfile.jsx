
import { useEffect, useState } from "react";
import axios from "axios";

function MyProfile() {
  const [profile, setProfile] = useState({
    company_name: "Mauli Construction Company",
    owner_name: "Mauli",
    email: "",
    phone: "",
    address: "",
    city: "Surat",
    state: "Gujarat",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/api/company-profile/"
      );

      if (response.data.profile) {
        setProfile((previous) => ({
          ...previous,
          ...response.data.profile,
        }));
      }
    } catch (error) {
      console.error("Error loading company profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/company-profile/update/",
        profile
      );

      setMessage("Company profile saved successfully!");
    } catch (error) {
      console.error("Error saving company profile:", error);
      setMessage(
        error.response?.data?.message ||
        "Unable to save profile. Please check the backend API."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="company-profile-page">
      <div className="profile-page-heading">
        <div>
          <h1>My Company Profile</h1>
          <p>Manage your construction company information.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-banner">
          <div className="profile-avatar">
            {profile.company_name?.charAt(0).toUpperCase() || "C"}
          </div>
          <div>
            <h2>{profile.company_name}</h2>
            <p>Construction Company</p>
          </div>
        </div>

        {loading ? (
          <p className="profile-loading">Loading profile...</p>
        ) : (
          <form onSubmit={handleSubmit} className="profile-form">
            <h3>Company Information</h3>

            <div className="profile-form-grid">
              <div className="profile-field">
                <label>Company Name *</label>
                <input
                  name="company_name"
                  value={profile.company_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="profile-field">
                <label>Owner Name *</label>
                <input
                  name="owner_name"
                  value={profile.owner_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                />
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="profile-field">
                <label>City</label>
                <input
                  name="city"
                  value={profile.city}
                  onChange={handleChange}
                />
              </div>

              <div className="profile-field">
                <label>State</label>
                <input
                  name="state"
                  value={profile.state}
                  onChange={handleChange}
                />
              </div>

              <div className="profile-field full-width">
                <label>Company Address</label>
                <textarea
                  name="address"
                  value={profile.address}
                  onChange={handleChange}
                  rows="3"
                />
              </div>

              <div className="profile-field full-width">
                <label>About Company</label>
                <textarea
                  name="description"
                  value={profile.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Write a short description about your company..."
                />
              </div>
            </div>

            {message && (
              <p className="profile-message">{message}</p>
            )}

            <div className="profile-form-actions">
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default MyProfile;
