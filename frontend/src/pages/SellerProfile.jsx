
import { useEffect, useState } from "react";
import API from "../services/api";
import "../App.css";

function SellerProfile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchProfile = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await API.get("profile/");
            setProfile(response.data);
        } catch (err) {
            setProfile(null);

            setError(
                err.response?.data?.error ||
                err.response?.data?.detail ||
                "Unable to load seller profile. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const displayValue = (value) => {
        if (
            value === null ||
            value === undefined ||
            String(value).trim() === ""
        ) {
            return "Not provided";
        }

        return value;
    };

    const sellerName =
        profile?.full_name ||
        profile?.username ||
        "Seller";

    const avatarLetter =
        sellerName.trim().charAt(0).toUpperCase() || "S";

    const roleLabel =
        profile?.role === "seller"
            ? "Seller / Property Owner"
            : displayValue(profile?.role);

    return (
        <div className="property-page seller-profile-page">

            {/* PAGE HEADER */}

            <div className="property-page-header">
                <div>
                    <span className="eyebrow">
                        SELLER PORTAL
                    </span>

                    <h1>Seller Profile</h1>

                    <p>
                        View your personal account information
                        and registered details.
                    </p>
                </div>

                <button
                    type="button"
                    className="property-back-button"
                    onClick={fetchProfile}
                    disabled={loading}
                >
                    {loading
                        ? "Loading..."
                        : "Refresh Profile"}
                </button>
            </div>

            {/* ERROR MESSAGE */}

            {error && (
                <div
                    className="property-error"
                    role="alert"
                >
                    {error}
                </div>
            )}

            {/* LOADING STATE */}

            {loading && (
                <div
                    className="property-section"
                    role="status"
                >
                    <p>Loading your seller profile...</p>
                </div>
            )}

            {/* SELLER PROFILE */}

            {!loading && !error && profile && (
                <>

                    {/* PROFILE BANNER */}

                    <section className="seller-profile-banner">

                        <div className="seller-profile-avatar">
                            {avatarLetter}
                        </div>

                        <div className="seller-profile-intro">

                            <span className="seller-profile-eyebrow">
                                BUILDSENSE SELLER ACCOUNT
                            </span>

                            <h2>{sellerName}</h2>

                            <p>{roleLabel}</p>

                        </div>

                        <div className="seller-profile-role">
                            Seller Account
                        </div>

                    </section>

                    {/* PERSONAL INFORMATION */}

                    <section className="property-section">

                        <h2>Personal Information</h2>

                        <div className="property-grid">

                            <div className="seller-profile-field">
                                <span>Full Name</span>

                                <div className="seller-profile-value">
                                    {displayValue(profile.full_name)}
                                </div>
                            </div>

                            <div className="seller-profile-field">
                                <span>Username</span>

                                <div className="seller-profile-value">
                                    {displayValue(profile.username)}
                                </div>
                            </div>

                            <div className="seller-profile-field">
                                <span>Email Address</span>

                                <div className="seller-profile-value">
                                    {displayValue(profile.email)}
                                </div>
                            </div>

                            <div className="seller-profile-field">
                                <span>Phone Number</span>

                                <div className="seller-profile-value">
                                    {displayValue(profile.phone)}
                                </div>
                            </div>

                        </div>

                    </section>

                    {/* ACCOUNT INFORMATION */}

                    <section className="property-section">

                        <h2>Account Information</h2>

                        <div className="property-grid">

                            <div className="seller-profile-field">
                                <span>Account ID</span>

                                <div className="seller-profile-value">
                                    {displayValue(profile.id)}
                                </div>
                            </div>

                            <div className="seller-profile-field">
                                <span>Account Role</span>

                                <div className="seller-profile-value">
                                    {roleLabel}
                                </div>
                            </div>

                        </div>

                    </section>

                    {/* ABOUT SELLER ACCOUNT */}

                    <section className="dashboard-panel">

                        <h2>About Your Seller Account</h2>

                        <p>
                            Your BuildSense seller account allows
                            you to publish properties, manage
                            listings, respond to buyer enquiries
                            and track property statuses.
                        </p>

                        <p>
                            The information displayed on this page
                            is retrieved from your registered
                            BuildSense account.
                        </p>

                    </section>

                </>
            )}

        </div>
    );
}

export default SellerProfile;
