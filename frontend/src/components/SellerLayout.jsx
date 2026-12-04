import {
    NavLink,
    Outlet,
    useLocation,
    useNavigate,
} from "react-router-dom";


// ==========================================
// SELLER PAGE TITLES
// ==========================================

const pageDetails = {
    "/dashboard": {
        title: "Seller Dashboard",
        subtitle: "Manage your property activities",
    },

    "/add-property": {
        title: "Add New Property",
        subtitle: "Create and publish your property listings",
    },

    "/manage-properties": {
        title: "Manage Properties",
        subtitle: "View and manage your listed properties",
    },

    "/buyer-enquiries": {
        title: "Buyer Enquiries",
        subtitle: "Manage enquiries from interested buyers",
    },

    "/property-status": {
        title: "Property Status",
        subtitle: "Track the current status of your properties",
    },

    "/seller-profile": {
        title: "Seller Profile",
        subtitle: "View your personal account information",
    },
};


// ==========================================
// REUSABLE SELLER LAYOUT
// ==========================================

function SellerLayout() {

    const navigate = useNavigate();
    const location = useLocation();

    let user = null;

    try {
        const savedUser = localStorage.getItem("sellerUser");

        if (savedUser) {
            user = JSON.parse(savedUser);
        }
    } catch (error) {
        console.error("Could not read seller information:", error);
    }

    const currentPage = pageDetails[location.pathname] || {
        title: "Seller Portal",
        subtitle: "Manage your BuildSense account",
    };


    // ==========================================
    // SELLER LOGOUT
    // ==========================================

    const handleLogout = () => {
        localStorage.removeItem("sellerToken");
        localStorage.removeItem("sellerUser");

        navigate("/", { replace: true });
    };


    // ==========================================
    // SIDEBAR ACTIVE LINK
    // ==========================================

    const getLinkClass = ({ isActive }) => {
        return isActive
            ? "sidebar-link active"
            : "sidebar-link";
    };


    return (
        <div className="seller-dashboard">

            {/* SELLER SIDEBAR */}

            <aside className="seller-sidebar">

                <div className="sidebar-brand">
                    <div className="brand-icon">B</div>

                    <div>
                        <h2>BuildSense</h2>
                        <span>Seller Portal</span>
                    </div>
                </div>

                <p className="sidebar-label">
                    MAIN MENU
                </p>

                <nav className="sidebar-nav">

                    <NavLink
                        to="/dashboard"
                        className={getLinkClass}
                        end
                    >
                        ▦ Dashboard
                    </NavLink>

                    <NavLink
                        to="/add-property"
                        className={getLinkClass}
                    >
                        ⌂ Add Property
                    </NavLink>

                    <NavLink
                        to="/manage-properties"
                        className={getLinkClass}
                    >
                        ▤ Manage Properties
                    </NavLink>

                    <NavLink
                        to="/buyer-enquiries"
                        className={getLinkClass}
                    >
                        ✉ Buyer Enquiries
                    </NavLink>

                    <NavLink
                        to="/property-status"
                        className={getLinkClass}
                    >
                        ◷ Property Status
                    </NavLink>

                    <NavLink
                        to="/seller-profile"
                        className={getLinkClass}
                    >
                        ♙ Seller Profile
                    </NavLink>

                </nav>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                    type="button"
                >
                    ↪ Logout
                </button>

            </aside>


            {/* MAIN SELLER AREA */}

            <main className="dashboard-main">

                {/* COMMON PAGE HEADER */}

                <header className="dashboard-topbar">

                    <div>
                        <h2>{currentPage.title}</h2>
                        <p>{currentPage.subtitle}</p>
                    </div>

                    <div className="seller-welcome">

                        <div className="seller-avatar">
                            {user?.full_name?.charAt(0) || "S"}
                        </div>

                        <div>
                            <strong>
                                {user?.full_name || "Seller"}
                            </strong>

                            <span>Property Seller</span>
                        </div>

                    </div>

                </header>


                {/* CURRENT PAGE CONTENT */}

                <Outlet />

            </main>

        </div>
    );
}

export default SellerLayout;