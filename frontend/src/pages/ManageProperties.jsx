import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../App.css";

const MEDIA_URL = "http://127.0.0.1:8000";

const STATUS_OPTIONS = [
    { value: "available", label: "Available" },
    { value: "negotiation", label: "Under Negotiation" },
    { value: "booked", label: "Booked" },
    { value: "sold", label: "Sold" },
];

const PROPERTY_TYPES = [
    { value: "flat", label: "Flat" },
    { value: "house", label: "House" },
    { value: "villa", label: "Villa" },
    { value: "plot", label: "Plot" },
    { value: "commercial", label: "Commercial" },
];

function ManageProperties() {

    const navigate = useNavigate();

    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [editData, setEditData] = useState({});

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);


    // ==========================================
    // FETCH SELLER PROPERTIES
    // ==========================================

    const fetchProperties = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("properties/");

            let data = response.data.results || response.data;
            let next = response.data.next;

            while (next) {
                const nextResponse = await API.get(next);

                data = [
                    ...data,
                    ...nextResponse.data.results,
                ];

                next = nextResponse.data.next;
            }

            setProperties(data);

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
    // PROPERTY STATISTICS
    // ==========================================

    const totalProperties = properties.length;

    const availableProperties = properties.filter(
        (property) => property.status === "available"
    ).length;

    const negotiationProperties = properties.filter(
        (property) => property.status === "negotiation"
    ).length;

    const bookedProperties = properties.filter(
        (property) => property.status === "booked"
    ).length;

    const soldProperties = properties.filter(
        (property) => property.status === "sold"
    ).length;


    // ==========================================
    // SEARCH AND FILTER PROPERTIES
    // ==========================================

    const filteredProperties = properties.filter((property) => {

        const search = searchTerm.trim().toLowerCase();

        const searchableText = [
            property.title,
            property.property_type,
            property.address,
            property.city,
            property.state,
            property.pincode,
            property.description,
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch = searchableText.includes(search);

        const matchesStatus =
            statusFilter === "all" ||
            property.status === statusFilter;

        return matchesSearch && matchesStatus;
    });


    // ==========================================
    // EDIT PROPERTY
    // ==========================================

    const handleEdit = (property) => {

        setEditingId(property.id);
        setSuccess("");

        setEditData({
            title: property.title || "",
            property_type: property.property_type || "house",
            price: property.price ?? "",
            description: property.description || "",
            address: property.address || "",
            city: property.city || "",
            state: property.state || "",
            pincode: property.pincode || "",
            area: property.area ?? "",
            bedrooms: property.bedrooms ?? "",
            bathrooms: property.bathrooms ?? "",
            status: property.status || "available",
        });
    };


    // ==========================================
    // HANDLE EDIT FORM CHANGES
    // ==========================================

    const handleChange = (e) => {

        const { name, value } = e.target;

        setEditData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };


    // ==========================================
    // CANCEL PROPERTY EDIT
    // ==========================================

    const handleCancel = () => {
        setEditingId(null);
        setEditData({});
    };


    // ==========================================
    // UPDATE PROPERTY
    // ==========================================

    const handleUpdate = async (e) => {

        e.preventDefault();

        if (saving || deletingId !== null) return;

        try {
            setSaving(true);
            setSuccess("");

            await API.patch(
                `properties/${editingId}/`,
                editData
            );

            setSuccess("Property updated successfully!");

            setEditingId(null);
            setEditData({});

            await fetchProperties();

        } catch (err) {

            console.error(
                "Update error:",
                err.response?.data || err
            );

            alert(
                "Unable to update property. Please check the details."
            );

        } finally {
            setSaving(false);
        }
    };


    // ==========================================
    // DELETE PROPERTY
    // ==========================================

    const handleDelete = async (propertyId) => {

        if (saving || deletingId !== null) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete this property? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            setDeletingId(propertyId);
            setSuccess("");

            await API.delete(
                `properties/${propertyId}/`
            );

            setSuccess("Property deleted successfully!");

            if (editingId === propertyId) {
                handleCancel();
            }

            await fetchProperties();

        } catch (err) {

            console.error(
                "Delete error:",
                err.response?.data || err
            );

            alert(
                "Unable to delete property. Please try again."
            );

        } finally {
            setDeletingId(null);
        }
    };


    // ==========================================
    // PROPERTY IMAGE URL
    // ==========================================

    const getImageUrl = (image) => {

        if (!image.image) return "";

        return image.image.startsWith("http")
            ? image.image
            : `${MEDIA_URL}${image.image}`;
    };


    // ==========================================
    // PROPERTY STATUS LABEL
    // ==========================================

    const getStatusLabel = (status) => {

        const selectedStatus = STATUS_OPTIONS.find(
            (option) => option.value === status
        );

        return selectedStatus
            ? selectedStatus.label
            : status;
    };


    // ==========================================
    // PROPERTY TYPE LABEL
    // ==========================================

    const getPropertyTypeLabel = (type) => {

        const selectedType = PROPERTY_TYPES.find(
            (option) => option.value === type
        );

        return selectedType
            ? selectedType.label
            : type;
    };


    // ==========================================
    // FORMAT NUMBERS
    // ==========================================

    const formatNumber = (value) => {

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return "Not specified";
        }

        const number = Number(value);

        return Number.isFinite(number)
            ? number.toLocaleString("en-IN")
            : value;
    };


    return (

        <div className="property-page manage-properties-page">

            {/* ==========================================
                PAGE HEADING
            ========================================== */}

            <div className="property-page-header">

                <div>
                    <span className="eyebrow">
                        SELLER PORTAL
                    </span>

                    <h1>Manage Properties</h1>

                    <p>
                        View, edit and manage your listed properties.
                    </p>
                </div>

                <button
                    type="button"
                    className="manage-add-button"
                    onClick={() => navigate("/add-property")}
                >
                    + Add New Property
                </button>

            </div>


            {/* ==========================================
                PROPERTY STATISTICS
            ========================================== */}

            <div className="manage-stats-grid">

                <div className="manage-stat-card">

                    <span>Total Properties</span>

                    <h2>
                        {loading || error ? "—" : totalProperties}
                    </h2>

                    <p>All property listings</p>

                </div>

                <div className="manage-stat-card manage-available">

                    <span>Available</span>

                    <h2>
                        {loading || error ? "—" : availableProperties}
                    </h2>

                    <p>Ready for buyers</p>

                </div>

                <div className="manage-stat-card manage-negotiation">

                    <span>Under Negotiation</span>

                    <h2>
                        {loading || error ? "—" : negotiationProperties}
                    </h2>

                    <p>Active discussions</p>

                </div>

                <div className="manage-stat-card manage-booked">

                    <span>Booked</span>

                    <h2>
                        {loading || error ? "—" : bookedProperties}
                    </h2>

                    <p>Reserved properties</p>

                </div>

                <div className="manage-stat-card manage-sold">

                    <span>Sold</span>

                    <h2>
                        {loading || error ? "—" : soldProperties}
                    </h2>

                    <p>Completed sales</p>

                </div>

            </div>


            {/* ==========================================
                SUCCESS AND ERROR MESSAGES
            ========================================== */}

            {success && (
                <div
                    className="property-success"
                    role="status"
                >
                    {success}
                </div>
            )}

            {error && (
                <div
                    className="property-error"
                    role="alert"
                >
                    {error}
                </div>
            )}


            {/* ==========================================
                SEARCH AND FILTER TOOLBAR
            ========================================== */}

            <div className="manage-toolbar">

                <div className="manage-search">

                    <span className="manage-search-icon">
                        ⌕
                    </span>

                    <input
                        type="search"
                        placeholder="Search properties by name or location..."
                        aria-label="Search properties"
                        value={searchTerm}
                        onChange={(e) =>
                            setSearchTerm(e.target.value)
                        }
                        disabled={saving || editingId !== null}
                    />

                </div>

                <select
                    className="manage-filter"
                    aria-label="Filter properties by status"
                    value={statusFilter}
                    onChange={(e) =>
                        setStatusFilter(e.target.value)
                    }
                    disabled={saving || editingId !== null}
                >

                    <option value="all">
                        All Statuses
                    </option>

                    {STATUS_OPTIONS.map((option) => (

                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>

                    ))}

                </select>

                <button
                    type="button"
                    className="property-back-button"
                    onClick={fetchProperties}
                    disabled={
                        loading ||
                        saving ||
                        deletingId !== null ||
                        editingId !== null
                    }
                >
                    ↻ Refresh
                </button>

            </div>


            {/* ==========================================
                PROPERTY LIST HEADING
            ========================================== */}

            <div className="manage-list-heading">

                <h2>Your Property Listings</h2>

                {!loading && !error && (
                    <span>
                        Showing {filteredProperties.length} of{" "}
                        {totalProperties} properties
                    </span>
                )}

            </div>


            {/* ==========================================
                LOADING STATE
            ========================================== */}

            {loading && (

                <div
                    className="property-section"
                    role="status"
                >
                    <p>Loading properties...</p>
                </div>

            )}


            {/* ==========================================
                EMPTY PROPERTY LIST
            ========================================== */}

            {!loading &&
                !error &&
                properties.length === 0 && (

                <div className="manage-empty-state">

                    <div className="manage-empty-icon">
                        ⌂
                    </div>

                    <h2>No Properties Found</h2>

                    <p>
                        You have not listed any properties yet.
                    </p>

                    <button
                        type="button"
                        className="manage-add-button"
                        onClick={() => navigate("/add-property")}
                    >
                        + List Your First Property
                    </button>

                </div>

            )}


            {/* ==========================================
                NO SEARCH RESULTS
            ========================================== */}

            {!loading &&
                !error &&
                properties.length > 0 &&
                filteredProperties.length === 0 && (

                <div className="manage-empty-state">

                    <h2>No Matching Properties</h2>

                    <p>
                        Try changing your search or status filter.
                    </p>

                    <button
                        type="button"
                        className="property-back-button"
                        onClick={() => {
                            setSearchTerm("");
                            setStatusFilter("all");
                        }}
                    >
                        Clear Filters
                    </button>

                </div>

            )}


            {/* ==========================================
                PROPERTY LISTINGS
            ========================================== */}

            {!loading && !error && (

                <div className="manage-property-list">

                    {filteredProperties.map((property) => (

                        <article
                            className="manage-property-card"
                            key={property.id}
                        >

                            {editingId === property.id ? (

                                /* ==========================================
                                   EDIT PROPERTY FORM
                                ========================================== */

                                <form
                                    className="manage-edit-form"
                                    onSubmit={handleUpdate}
                                >

                                    <div className="manage-edit-heading">

                                        <span className="eyebrow">
                                            EDIT LISTING
                                        </span>

                                        <h2>Edit Property</h2>

                                        <p>
                                            Update your property information.
                                        </p>

                                    </div>


                                    {/* BASIC INFORMATION */}

                                    <section className="manage-edit-section">

                                        <h3>Basic Information</h3>

                                        <div className="property-grid">

                                            <div className="property-field full-width">

                                                <label>Property Title</label>

                                                <input
                                                    name="title"
                                                    value={editData.title}
                                                    onChange={handleChange}
                                                    required
                                                />

                                            </div>

                                            <div className="property-field">

                                                <label>Property Type</label>

                                                <select
                                                    name="property_type"
                                                    value={editData.property_type}
                                                    onChange={handleChange}
                                                >

                                                    {PROPERTY_TYPES.map((type) => (

                                                        <option
                                                            key={type.value}
                                                            value={type.value}
                                                        >
                                                            {type.label}
                                                        </option>

                                                    ))}

                                                </select>

                                            </div>

                                            <div className="property-field">

                                                <label>Price (₹)</label>

                                                <input
                                                    type="number"
                                                    name="price"
                                                    value={editData.price}
                                                    onChange={handleChange}
                                                    min="0"
                                                    step="0.01"
                                                    required
                                                />

                                            </div>

                                            <div className="property-field">

                                                <label>Area (sq. ft.)</label>

                                                <input
                                                    type="number"
                                                    name="area"
                                                    value={editData.area}
                                                    onChange={handleChange}
                                                    min="0"
                                                    step="0.01"
                                                    required
                                                />

                                            </div>

                                            <div className="property-field">

                                                <label>Property Status</label>

                                                <select
                                                    name="status"
                                                    value={editData.status}
                                                    onChange={handleChange}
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

                                            </div>

                                            <div className="property-field">

                                                <label>Bedrooms</label>

                                                <input
                                                    type="number"
                                                    name="bedrooms"
                                                    value={editData.bedrooms}
                                                    onChange={handleChange}
                                                    min="0"
                                                />

                                            </div>

                                            <div className="property-field">

                                                <label>Bathrooms</label>

                                                <input
                                                    type="number"
                                                    name="bathrooms"
                                                    value={editData.bathrooms}
                                                    onChange={handleChange}
                                                    min="0"
                                                />

                                            </div>

                                        </div>

                                    </section>


                                    {/* LOCATION INFORMATION */}

                                    <section className="manage-edit-section">

                                        <h3>Location Information</h3>

                                        <div className="property-grid">

                                            <div className="property-field full-width">

                                                <label>Full Address</label>

                                                <input
                                                    name="address"
                                                    value={editData.address}
                                                    onChange={handleChange}
                                                    required
                                                />

                                            </div>

                                            <div className="property-field">

                                                <label>City</label>

                                                <input
                                                    name="city"
                                                    value={editData.city}
                                                    onChange={handleChange}
                                                    required
                                                />

                                            </div>

                                            <div className="property-field">

                                                <label>State</label>

                                                <input
                                                    name="state"
                                                    value={editData.state}
                                                    onChange={handleChange}
                                                    required
                                                />

                                            </div>

                                            <div className="property-field">

                                                <label>Pincode</label>

                                                <input
                                                    name="pincode"
                                                    value={editData.pincode}
                                                    onChange={handleChange}
                                                    required
                                                />

                                            </div>

                                        </div>

                                    </section>


                                    {/* DESCRIPTION */}

                                    <section className="manage-edit-section">

                                        <h3>Property Description</h3>

                                        <div className="property-field">

                                            <label>Description</label>

                                            <textarea
                                                name="description"
                                                value={editData.description}
                                                onChange={handleChange}
                                                rows="5"
                                                required
                                            />

                                        </div>

                                    </section>


                                    {/* EDIT FORM BUTTONS */}

                                    <div className="manage-edit-actions">

                                        <button
                                            type="button"
                                            className="cancel-button"
                                            onClick={handleCancel}
                                            disabled={saving}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="property-submit-button"
                                            disabled={saving}
                                        >
                                            {saving
                                                ? "Saving Changes..."
                                                : "Save Changes"}
                                        </button>

                                    </div>

                                </form>

                            ) : (

                                /* ==========================================
                                   PROFESSIONAL PROPERTY CARD
                                ========================================== */

                                <>

                                    {/* PROPERTY PHOTOGRAPHS */}

                                    <div className="manage-card-gallery">

                                        {property.images &&
                                            property.images.length > 0 ? (

                                            property.images.map((image, index) => (

                                                <img
                                                    key={image.id || index}
                                                    src={getImageUrl(image)}
                                                    alt={`${property.title} ${index + 1}`}
                                                    className="manage-card-image"
                                                    loading="lazy"
                                                />

                                            ))

                                        ) : (

                                            <div className="property-no-image">
                                                No photographs available
                                            </div>

                                        )}

                                    </div>


                                    {/* PROPERTY INFORMATION */}

                                    <div className="manage-card-content">

                                        <div className="manage-card-top">

                                            <span className="manage-property-id">
                                                PROPERTY #{String(property.id).padStart(3, "0")}
                                            </span>

                                            <span
                                                className={`property-status-badge ${property.status}`}
                                            >
                                                {getStatusLabel(property.status)}
                                            </span>

                                        </div>


                                        <h2 className="manage-property-title">
                                            {property.title}
                                        </h2>


                                        <p className="manage-property-location">

                                            <span>⌖</span>{" "}

                                            {[
                                                property.address,
                                                property.city,
                                                property.state,
                                                property.pincode,
                                            ]
                                                .filter(Boolean)
                                                .join(", ")}

                                        </p>


                                        {/* PROPERTY PRICE */}

                                        <div className="manage-price-section">

                                            <span>LISTING PRICE</span>

                                            <h2>
                                                ₹ {formatNumber(property.price)}
                                            </h2>

                                        </div>


                                        {/* PROPERTY SPECIFICATIONS */}

                                        <div className="manage-details-grid">

                                            <div className="manage-detail-item">

                                                <span className="manage-detail-icon">
                                                    ⌂
                                                </span>

                                                <span className="manage-detail-label">
                                                    Property Type
                                                </span>

                                                <strong>
                                                    {getPropertyTypeLabel(
                                                        property.property_type
                                                    )}
                                                </strong>

                                            </div>


                                            <div className="manage-detail-item">

                                                <span className="manage-detail-icon">
                                                    ▣
                                                </span>

                                                <span className="manage-detail-label">
                                                    Total Area
                                                </span>

                                                <strong>
                                                    {formatNumber(property.area)} sq. ft.
                                                </strong>

                                            </div>


                                            <div className="manage-detail-item">

                                                <span className="manage-detail-icon">
                                                    ▤
                                                </span>

                                                <span className="manage-detail-label">
                                                    Bedrooms
                                                </span>

                                                <strong>
                                                    {property.bedrooms ?? "Not specified"}
                                                </strong>

                                            </div>


                                            <div className="manage-detail-item">

                                                <span className="manage-detail-icon">
                                                    ◫
                                                </span>

                                                <span className="manage-detail-label">
                                                    Bathrooms
                                                </span>

                                                <strong>
                                                    {property.bathrooms ?? "Not specified"}
                                                </strong>

                                            </div>

                                        </div>


                                        {/* PROPERTY DESCRIPTION */}

                                        <div className="manage-description">

                                            <h3>Property Description</h3>

                                            <p>
                                                {property.description ||
                                                    "No description available."}
                                            </p>

                                        </div>


                                        {/* PROPERTY ACTION BUTTONS */}

                                        <div className="manage-card-actions">

                                            <button
                                                type="button"
                                                className="manage-edit-button"
                                                onClick={() => handleEdit(property)}
                                                disabled={
                                                    saving ||
                                                    deletingId !== null ||
                                                    editingId !== null
                                                }
                                            >
                                                ✎ Edit Property
                                            </button>

                                            <button
                                                type="button"
                                                className="manage-delete-button"
                                                onClick={() => handleDelete(property.id)}
                                                disabled={
                                                    saving ||
                                                    deletingId !== null ||
                                                    editingId !== null
                                                }
                                            >
                                                {deletingId === property.id
                                                    ? "Deleting..."
                                                    : "Delete Property"}
                                            </button>

                                        </div>

                                    </div>

                                </>

                            )}

                        </article>

                    ))}

                </div>

            )}

        </div>

    );
}

export default ManageProperties;