
import { useEffect, useState } from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    useNavigate,
} from "react-router-dom";

import API from "./services/api";

import SellerLayout from "./components/SellerLayout.jsx";

import AddProperty from "./pages/AddProperty.jsx";
import ManageProperties from "./pages/ManageProperties.jsx";
import BuyerEnquiries from "./pages/BuyerEnquiries.jsx";
import PropertyStatus from "./pages/PropertyStatus.jsx";
import SellerProfile from "./pages/SellerProfile.jsx";

import "./App.css";


// ==========================================
// SELLER LOGIN
// ==========================================

function Login() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await API.post("login/", {
                username,
                password,
            });

            localStorage.setItem(
                "sellerToken",
                response.data.token
            );

            localStorage.setItem(
                "sellerUser",
                JSON.stringify(response.data.user)
            );

            navigate("/dashboard");

        } catch (err) {
            setError(
                err.response?.data?.error ||
                "Login failed. Please check your details."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <header className="login-header">

                <div className="brand">

                    <div className="brand-icon">B</div>

                    <div>
                        <h2>BuildSense</h2>
                        <span>
                            Build Smarter. Invest Better.
                        </span>
                    </div>

                </div>

            </header>

            <main className="login-container">

                <section className="login-card">

                    <div className="login-heading">

                        <span className="eyebrow">
                            SELLER PORTAL
                        </span>

                        <h1>Welcome Back</h1>

                        <p>
                            Sign in to manage your properties
                            and buyer enquiries.
                        </p>

                    </div>

                    <form onSubmit={handleLogin}>

                        <div className="form-group">

                            <label htmlFor="username">
                                Username
                            </label>

                            <input
                                id="username"
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) =>
                                    setUsername(e.target.value)
                                }
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label htmlFor="password">
                                Password
                            </label>

                            <input
                                id="password"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                required
                            />

                        </div>

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading
                                ? "Signing in..."
                                : "Sign In"}
                        </button>

                    </form>

                    <div className="login-footer">
                        Secure Seller Access · BuildSense
                    </div>

                </section>

                <div className="login-description">

                    <span>
                        YOUR PROPERTY. YOUR CONTROL.
                    </span>

                    <h2>
                        Manage your properties with confidence.
                    </h2>

                    <p>
                        Add property listings, track their status
                        and stay connected with interested buyers.
                    </p>

                </div>

            </main>

        </div>
    );
}


// ==========================================
// SELLER DASHBOARD
// ==========================================

function SellerDashboard() {

    const [user, setUser] = useState(null);

    const [propertyCount, setPropertyCount] = useState(null);
    const [enquiryCount, setEnquiryCount] = useState(null);
    const [availableCount, setAvailableCount] = useState(null);
    const [soldCount, setSoldCount] = useState(null);

    const [propertyError, setPropertyError] = useState(false);
    const [enquiryError, setEnquiryError] = useState(false);


    useEffect(() => {

        // LOAD SELLER INFORMATION

        try {

            const savedUser = localStorage.getItem("sellerUser");

            if (savedUser) {
                setUser(JSON.parse(savedUser));
            }

        } catch (error) {
            console.error(
                "Could not read seller information:",
                error
            );
        }


        // FETCH SELLER PROPERTIES

        const loadProperties = async () => {

            try {

                const response = await API.get("properties/");

                let data =
                    response.data.results || response.data;

                let next = response.data.next;


                // SUPPORT PAGINATED PROPERTY RESPONSES

                while (next) {

                    const nextResponse = await API.get(next);

                    data = [
                        ...data,
                        ...nextResponse.data.results,
                    ];

                    next = nextResponse.data.next;
                }

                setPropertyCount(data.length);

                setAvailableCount(
                    data.filter(
                        (property) =>
                            property.status === "available"
                    ).length
                );

                setSoldCount(
                    data.filter(
                        (property) =>
                            property.status === "sold"
                    ).length
                );

                setPropertyError(false);

            } catch (error) {

                console.error(
                    "Could not load properties:",
                    error
                );

                setPropertyError(true);
            }
        };


        // FETCH SELLER BUYER ENQUIRIES

        const loadEnquiries = async () => {

            try {

                const response = await API.get("enquiries/");

                const data =
                    response.data.results || response.data;

                setEnquiryCount(
                    response.data.count ?? data.length
                );

                setEnquiryError(false);

            } catch (error) {

                console.error(
                    "Could not load enquiries:",
                    error
                );

                setEnquiryError(true);
            }
        };

        loadProperties();
        loadEnquiries();

    }, []);


    return (

        <section className="dashboard-content">

            {/* WELCOME BANNER */}

            <div className="welcome-banner">

                <div>

                    <span>
                        BUILDSENSE SELLER PORTAL
                    </span>

                    <h1>
                        Welcome, {user?.full_name || "Seller"}!
                    </h1>

                    <p>
                        Here's an overview of your property
                        management activities.
                    </p>

                </div>

                <div className="banner-symbol">
                    ⌂
                </div>

            </div>


            {/* DASHBOARD OVERVIEW */}

            <h2 className="section-heading">
                Overview
            </h2>

            <div className="stats-grid">


                {/* TOTAL PROPERTIES */}

                <div className="stat-card">

                    <span>Total Properties</span>

                    <h2>{propertyCount ?? "—"}</h2>

                    <p>
                        {propertyError
                            ? "Could not load properties"
                            : "Your listed properties"}
                    </p>

                </div>


                {/* BUYER ENQUIRIES */}

                <div className="stat-card">

                    <span>Buyer Enquiries</span>

                    <h2>{enquiryCount ?? "—"}</h2>

                    <p>
                        {enquiryError
                            ? "Could not load enquiries"
                            : "Enquiries received"}
                    </p>

                </div>


                {/* AVAILABLE PROPERTIES */}

                <div className="stat-card">

                    <span>Available Properties</span>

                    <h2>{availableCount ?? "—"}</h2>

                    <p>
                        Properties available for sale
                    </p>

                </div>


                {/* SOLD PROPERTIES */}

                <div className="stat-card">

                    <span>Sold Properties</span>

                    <h2>{soldCount ?? "—"}</h2>

                    <p>
                        Completed property sales
                    </p>

                </div>

            </div>


            {/* QUICK OVERVIEW */}

            <section className="dashboard-panel">

                <h2>Quick Overview</h2>

                <p>
                    Your Seller account is connected successfully.
                    You can start managing your property listings.
                </p>

            </section>

        </section>

    );
}


// ==========================================
// PROTECTED SELLER ROUTES
// ==========================================

function ProtectedDashboard({ children }) {

    const token = localStorage.getItem("sellerToken");

    return token
        ? children
        : <Navigate to="/" replace />;
}


// ==========================================
// APPLICATION ROUTES
// ==========================================

function App() {

    return (

        <BrowserRouter>

            <Routes>


                {/* PUBLIC SELLER LOGIN */}

                <Route
                    path="/"
                    element={<Login />}
                />


                {/* COMMON PROTECTED SELLER LAYOUT */}

                <Route
                    element={
                        <ProtectedDashboard>
                            <SellerLayout />
                        </ProtectedDashboard>
                    }
                >


                    {/* SELLER DASHBOARD */}

                    <Route
                        path="/dashboard"
                        element={<SellerDashboard />}
                    />


                    {/* ADD PROPERTY */}

                    <Route
                        path="/add-property"
                        element={<AddProperty />}
                    />


                    {/* MANAGE PROPERTIES */}

                    <Route
                        path="/manage-properties"
                        element={<ManageProperties />}
                    />


                    {/* BUYER ENQUIRIES */}

                    <Route
                        path="/buyer-enquiries"
                        element={<BuyerEnquiries />}
                    />


                    {/* PROPERTY STATUS */}

                    <Route
                        path="/property-status"
                        element={<PropertyStatus />}
                    />


                    {/* SELLER PROFILE */}

                    <Route
                        path="/seller-profile"
                        element={<SellerProfile />}
                    />

                </Route>


                {/* INVALID ROUTES */}

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>

    );
}

export default App;
