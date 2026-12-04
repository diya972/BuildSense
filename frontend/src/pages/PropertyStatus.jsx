
import { useEffect, useState } from "react";
import API from "../services/api";
import "../App.css";


// ==========================================
// PROPERTY STATUS OPTIONS
// ==========================================

const STATUS_OPTIONS = [
    { value: "available", label: "Available" },
    { value: "negotiation", label: "Under Negotiation" },
    { value: "booked", label: "Booked" },
    { value: "sold", label: "Sold" },
];


// ==========================================
// PROPERTY STATUS PAGE
// ==========================================

function PropertyStatus() {

    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [filter, setFilter] = useState("all");
    const [selectedStatuses, setSelectedStatuses] = useState({});
    const [updatingId, setUpdatingId] = useState(null);


    // ==========================================
    // FETCH SELLER PROPERTIES
    // ==========================================

    const fetchProperties = async () => {

        setLoading(true);
        setError("");

        try {

            const response = await API.get("properties/");

            let data = response.data.results || response.data;
            let next = response.data.next;

            // SUPPORT PAGINATED RESPONSES

            while (next) {

                const nextResponse = await API.get(next);

                data = [
                    ...data,
                    ...nextResponse.data.results,
                ];

                next = nextResponse.data.next;
            }

            setProperties(data);

            const initialStatuses = {};

            data.forEach((property) => {
                initialStatuses[property.id] = property.status;
            });

            setSelectedStatuses(initialStatuses);

        } catch (err) {

            console.error("Property loading error:", err);

            setError(
                "Unable to load properties. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };


    useEffect(() => {
        fetchProperties();
    }, []);


    // ==========================================
    // STATUS COUNTS
    // ==========================================

    const availableCount = properties.filter(
        (property) => property.status === "available"
    ).length;

    const negotiationCount = properties.filter(
        (property) => property.status === "negotiation"
    ).length;

    const bookedCount = properties.filter(
        (property) => property.status === "booked"
    ).length;

    const soldCount = properties.filter(
        (property) => property.status === "sold"
    ).length;


    // ==========================================
    // FILTER PROPERTIES
    // ==========================================

    const filteredProperties =
        filter === "all"
            ? properties
            : properties.filter(
                (property) => property.status === filter
            );


    // ==========================================
    // GET STATUS DISPLAY NAME
    // ==========================================

    const getStatusLabel = (status) => {

        const option = STATUS_OPTIONS.find(
            (item) => item.value === status
        );

        return option ? option.label : status;
    };


    // ==========================================
    // HANDLE STATUS SELECTION
    // ==========================================

    const handleStatusChange = (propertyId, newStatus) => {

        setSelectedStatuses((previous) => ({
            ...previous,
            [propertyId]: newStatus,
        }));

        setSuccess("");
        setError("");
    };


    // ==========================================
    // UPDATE PROPERTY STATUS
    // ==========================================

    const handleStatusUpdate = async (property) => {

        const newStatus = selectedStatuses[property.id];

        if (
            !newStatus ||
            newStatus === property.status ||
            updatingId !== null
        ) {
            return;
        }

        const confirmed = window.confirm(
            `Change "${property.title}" status from ` +
            `${getStatusLabel(property.status)} to ` +
            `${getStatusLabel(newStatus)}?`
        );

        if (!confirmed) return;

        setUpdatingId(property.id);
        setError("");
        setSuccess("");

        try {

            const response = await API.patch(
                `properties/${property.id}/`,
                {
                    status: newStatus,
                }
            );

            const savedStatus = response.data.status;

            setProperties((previous) =>
                previous.map((item) =>
                    item.id === property.id
                        ? {
                            ...item,
                            status: savedStatus,
                        }
                        : item
                )
            );

            setSelectedStatuses((previous) => ({
                ...previous,
                [property.id]: savedStatus,
            }));

            setSuccess(
                `Status updated successfully for "${property.title}".`
            );

        } catch (err) {

            console.error(
                "Status update error:",
                err.response?.data || err
            );

            setError(
                "Unable to update property status. Please try again."
            );

        } finally {

            setUpdatingId(null);
        }
    };


    // ==========================================
    // PAGE CONTENT
    // ==========================================

    return (

        <div className="property-page">

            <div className="property-page-header">

                <div>

                    <span className="eyebrow">
                        SELLER PORTAL
                    </span>

                    <h1>Property Status</h1>

                    <p>
                        Monitor and update the current status
                        of your listed properties.
                    </p>

                </div>

                <button
                    type="button"
                    className="property-back-button"
                    onClick={() => {
                        setSuccess("");
                        fetchProperties();
                    }}
                    disabled={loading || updatingId !== null}
                >
                    Refresh Properties
                </button>

            </div>


            {/* SUCCESS AND ERROR MESSAGES */}

            {success && (
                <div className="property-success" role="status">
                    {success}
                </div>
            )}

            {error && (
                <div className="property-error" role="alert">
                    {error}
                </div>
            )}


            {/* PROPERTY STATUS STATISTICS */}

            <div className="stats-grid">

                <div className="stat-card status-available-card">

                    <span>Available</span>

                    <h2>
                        {loading ? "—" : availableCount}
                    </h2>

                    <p>Properties ready for sale</p>

                </div>

                <div className="stat-card status-negotiation-card">

                    <span>Under Negotiation</span>

                    <h2>
                        {loading ? "—" : negotiationCount}
                    </h2>

                    <p>Discussions in progress</p>

                </div>

                <div className="stat-card status-booked-card">

                    <span>Booked</span>

                    <h2>
                        {loading ? "—" : bookedCount}
                    </h2>

                    <p>Reserved properties</p>

                </div>

                <div className="stat-card status-sold-card">

                    <span>Sold</span>

                    <h2>
                        {loading ? "—" : soldCount}
                    </h2>

                    <p>Completed property sales</p>

                </div>

            </div>


            {/* PROPERTY FILTERS */}

            <h2 className="section-heading">
                Track Your Properties
            </h2>

            <div className="status-filter-bar">

                <button
                    type="button"
                    className={
                        filter === "all"
                            ? "status-filter-button active"
                            : "status-filter-button"
                    }
                    onClick={() => setFilter("all")}
                >
                    All Properties ({properties.length})
                </button>

                {STATUS_OPTIONS.map((option) => (

                    <button
                        key={option.value}
                        type="button"
                        className={
                            filter === option.value
                                ? "status-filter-button active"
                                : "status-filter-button"
                        }
                        onClick={() => setFilter(option.value)}
                    >
                        {option.label}
                    </button>

                ))}

            </div>


            {/* LOADING MESSAGE */}

            {loading && (
                <div className="property-section">
                    <p>Loading property statuses...</p>
                </div>
            )}


            {/* EMPTY STATE */}

            {!loading && !error &&
                filteredProperties.length === 0 && (

                <div className="property-section">

                    <h2>No Properties Found</h2>

                    <p>
                        {filter === "all"
                            ? "You have not listed any properties yet."
                            : "No properties match the selected status."}
                    </p>

                </div>

            )}


            {/* PROPERTY STATUS TABLE */}

            {!loading && filteredProperties.length > 0 && (

                <div className="status-table-container">

                    <table className="status-table">

                        <thead>

                            <tr>
                                <th>Property Details</th>
                                <th>Price</th>
                                <th>Current Status</th>
                                <th>Change Status</th>
                                <th>Action</th>
                            </tr>

                        </thead>

                        <tbody>

                            {filteredProperties.map((property) => (

                                <tr key={property.id}>

                                    <td>

                                        <strong className="status-property-title">
                                            {property.title}
                                        </strong>

                                        <span className="status-property-location">
                                            {property.city}, {property.state}
                                        </span>

                                    </td>

                                    <td>

                                        ₹ {Number(
                                            property.price
                                        ).toLocaleString("en-IN")}

                                    </td>

                                    <td>

                                        <span
                                            className={
                                                `property-status-badge ${property.status}`
                                            }
                                        >
                                            {getStatusLabel(property.status)}
                                        </span>

                                    </td>

                                    <td>

                                        <select
                                            className="status-select"
                                            aria-label={`Status for ${property.title}`}
                                            value={
                                                selectedStatuses[property.id]
                                                ?? property.status
                                            }
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    property.id,
                                                    e.target.value
                                                )
                                            }
                                            disabled={updatingId !== null}
                                        >

                                            {STATUS_OPTIONS.map((option) => (

                                                <option
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </option>

                                            ))}

                                        </select>

                                    </td>

                                    <td>

                                        <button
                                            type="button"
                                            className="property-submit-button"
                                            disabled={
                                                updatingId !== null ||
                                                selectedStatuses[property.id]
                                                === property.status
                                            }
                                            onClick={() =>
                                                handleStatusUpdate(property)
                                            }
                                        >
                                            {updatingId === property.id
                                                ? "Updating..."
                                                : "Update"}
                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}


            {/* STATUS INFORMATION */}

            <section className="dashboard-panel">

                <h2>About Property Status</h2>

                <p>
                    Keep your property statuses updated to help
                    interested buyers understand the availability
                    of your listings.
                </p>

                <p>
                    Status changes are saved to your BuildSense
                    account and reflected in your property listings.
                </p>

            </section>

        </div>

    );
}

export default PropertyStatus;
