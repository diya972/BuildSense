import React, { useEffect, useState } from "react";
import API from "../services/api";
import "./BuyerEnquiries.css";

function BuyerEnquiries() {

    // ==========================================
    // STATES
    // ==========================================

    const [enquiries, setEnquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [responses, setResponses] = useState({});
    const [savingId, setSavingId] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");


    // ==========================================
    // FETCH BUYER ENQUIRIES
    // ==========================================

    const fetchEnquiries = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("enquiries/");

            let data = response.data.results || response.data;
            let next = response.data.next;

            while (next) {
                const nextResponse = await API.get(next);

                data = [
                    ...data,
                    ...nextResponse.data.results
                ];

                next = nextResponse.data.next;
            }

            setEnquiries(data);

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load buyer enquiries. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEnquiries();
    }, []);


    // ==========================================
    // RESPONSE INPUT
    // ==========================================

    const handleResponseChange = (id, value) => {
        setResponses((previous) => ({
            ...previous,
            [id]: value
        }));

        setSuccess("");
    };


    // ==========================================
    // UPDATE ENQUIRY STATUS
    // ==========================================

    const handleStatusChange = async (id, status) => {

        if (savingId !== null) return;

        try {
            setSavingId(id);
            setSuccess("");
            setError("");

            await API.patch(`enquiries/${id}/`, {
                status
            });

            await fetchEnquiries();

            setSuccess("Enquiry status updated successfully!");

        } catch (err) {
            alert(
                err.response?.data?.detail ||
                "Unable to update enquiry status."
            );
        } finally {
            setSavingId(null);
        }
    };


    // ==========================================
    // SEND SELLER RESPONSE
    // ==========================================

    const handleSendResponse = async (enquiry) => {

        if (savingId !== null) return;

        const message = responses[enquiry.id]?.trim();

        if (!message) {
            alert("Please enter a response before submitting.");
            return;
        }

        try {
            setSavingId(enquiry.id);
            setSuccess("");
            setError("");

            await API.patch(`enquiries/${enquiry.id}/`, {
                seller_response: message
            });

            setResponses((previous) => ({
                ...previous,
                [enquiry.id]: ""
            }));

            await fetchEnquiries();

            setSuccess("Response submitted successfully!");

        } catch (err) {
            alert(
                err.response?.data?.detail ||
                "Unable to submit your response."
            );
        } finally {
            setSavingId(null);
        }
    };


    // ==========================================
    // ENQUIRY STATISTICS
    // ==========================================

    const totalEnquiries = enquiries.length;

    const pendingEnquiries = enquiries.filter(
        (item) => item.status === "pending"
    ).length;

    const respondedEnquiries = enquiries.filter(
        (item) => item.status === "responded"
    ).length;

    const closedEnquiries = enquiries.filter(
        (item) => item.status === "closed"
    ).length;


    // ==========================================
    // SEARCH AND FILTER
    // ==========================================

    const filteredEnquiries = enquiries.filter((enquiry) => {

        const search = searchTerm.trim().toLowerCase();

        const searchableText = [
            enquiry.property_title,
            enquiry.buyer_name,
            enquiry.buyer_username,
            enquiry.buyer_email,
            enquiry.buyer_phone,
            enquiry.message,
            enquiry.id
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch = searchableText.includes(search);

        const matchesStatus =
            statusFilter === "all" ||
            enquiry.status === statusFilter;

        return matchesSearch && matchesStatus;
    });


    // ==========================================
    // HELPER FUNCTIONS
    // ==========================================

    const getStatusClass = (status) => {
        return `enquiry-status ${status}`;
    };

    const getStatusLabel = (status) => {

        const labels = {
            pending: "Pending",
            responded: "Responded",
            closed: "Closed"
        };

        return labels[status] || status;
    };

    const getBuyerName = (enquiry) => {
        return (
            enquiry.buyer_name ||
            enquiry.buyer_username ||
            "Buyer"
        );
    };

    const formatDate = (date) => {

        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };


    // ==========================================
    // PAGE DESIGN
    // ==========================================

    return (
        <div className="buyer-enquiries-page">

            {/* PAGE HEADING */}

            <div className="enquiries-heading">

                <div>
                    <span className="eyebrow">
                        SELLER PORTAL
                    </span>

                    <h1>Buyer Enquiries</h1>

                    <p>
                        Manage buyer questions and respond to
                        interested property buyers.
                    </p>
                </div>

                <button
                    type="button"
                    className="refresh-enquiries-btn"
                    onClick={fetchEnquiries}
                    disabled={loading || savingId !== null}
                >
                    ↻ {loading ? "Loading..." : "Refresh Enquiries"}
                </button>

            </div>


            {/* SUCCESS MESSAGE */}

            {success && (
                <div
                    className="enquiry-success"
                    role="status"
                >
                    ✓ {success}
                </div>
            )}


            {/* ERROR MESSAGE */}

            {error && (
                <div
                    className="enquiry-error"
                    role="alert"
                >
                    {error}
                </div>
            )}


            {/* SUMMARY CARDS */}

            <div className="enquiries-summary">

                <div className="enquiry-summary-card total-card">

                    <div className="enquiry-summary-icon">
                        ✉
                    </div>

                    <h3>Total Enquiries</h3>

                    <p>{loading || error ? "—" : totalEnquiries}</p>

                    <span>All received enquiries</span>

                </div>


                <div className="enquiry-summary-card pending-card">

                    <div className="enquiry-summary-icon">
                        ◷
                    </div>

                    <h3>Pending</h3>

                    <p>{loading || error ? "—" : pendingEnquiries}</p>

                    <span>Awaiting your response</span>

                </div>


                <div className="enquiry-summary-card responded-card">

                    <div className="enquiry-summary-icon">
                        ↩
                    </div>

                    <h3>Responded</h3>

                    <p>{loading || error ? "—" : respondedEnquiries}</p>

                    <span>Responses submitted</span>

                </div>


                <div className="enquiry-summary-card closed-card">

                    <div className="enquiry-summary-icon">
                        ✓
                    </div>

                    <h3>Closed</h3>

                    <p>{loading || error ? "—" : closedEnquiries}</p>

                    <span>Completed enquiries</span>

                </div>

            </div>


            {/* SEARCH AND FILTER TOOLBAR */}

            <div className="enquiry-toolbar">

                <div className="enquiry-search-box">

                    <span className="enquiry-search-icon">
                        ⌕
                    </span>

                    <input
                        type="search"
                        aria-label="Search buyer enquiries"
                        placeholder="Search by buyer, property or email..."
                        value={searchTerm}
                        onChange={(event) =>
                            setSearchTerm(event.target.value)
                        }
                    />

                </div>


                <div className="enquiry-filter-box">

                    <label htmlFor="enquiry-filter">
                        Status
                    </label>

                    <select
                        id="enquiry-filter"
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value)
                        }
                    >
                        <option value="all">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="responded">Responded</option>
                        <option value="closed">Closed</option>
                    </select>

                </div>


                <button
                    type="button"
                    className="clear-enquiry-filters"
                    onClick={() => {
                        setSearchTerm("");
                        setStatusFilter("all");
                    }}
                >
                    Clear Filters
                </button>

            </div>


            {/* ENQUIRIES LIST HEADING */}

            <div className="enquiry-list-heading">

                <h2>Your Buyer Enquiries</h2>

                {!loading && !error && (
                    <span>
                        {filteredEnquiries.length} of {totalEnquiries}
                        {" "}enquiries
                    </span>
                )}

            </div>


            {/* LOADING STATE */}

            {loading && (
                <div
                    className="no-enquiries"
                    role="status"
                >
                    <p>Loading buyer enquiries...</p>
                </div>
            )}


            {/* NO ENQUIRIES */}

            {!loading && !error && enquiries.length === 0 && (

                <div className="no-enquiries">

                    <div className="empty-enquiry-icon">
                        ✉
                    </div>

                    <h2>No Buyer Enquiries Yet</h2>

                    <p>
                        Buyer enquiries will appear here when
                        someone sends an enquiry about one
                        of your properties.
                    </p>

                </div>

            )}


            {/* NO SEARCH RESULTS */}

            {!loading &&
                !error &&
                enquiries.length > 0 &&
                filteredEnquiries.length === 0 && (

                    <div className="no-enquiries">

                        <div className="empty-enquiry-icon">
                            ⌕
                        </div>

                        <h2>No Matching Enquiries</h2>

                        <p>
                            Try changing your search or selected status.
                        </p>

                        <button
                            type="button"
                            className="clear-enquiry-filters"
                            onClick={() => {
                                setSearchTerm("");
                                setStatusFilter("all");
                            }}
                        >
                            Clear Filters
                        </button>

                    </div>

                )}


            {/* ENQUIRY CARDS */}

            {!loading &&
                !error &&
                filteredEnquiries.length > 0 && (

                    <div className="enquiries-list">

                        {filteredEnquiries.map((enquiry) => (

                            <div
                                className="enquiry-card"
                                key={enquiry.id}
                            >

                                {/* CARD HEADER */}

                                <div className="enquiry-card-header">

                                    <div>

                                        <span className="enquiry-reference">
                                            ENQUIRY #
                                            {String(enquiry.id).padStart(3, "0")}
                                        </span>

                                        <h2>
                                            {enquiry.property_title}
                                        </h2>

                                        <small className="enquiry-date">
                                            Received: {formatDate(enquiry.created_at)}
                                        </small>

                                    </div>

                                    <span
                                        className={getStatusClass(enquiry.status)}
                                    >
                                        {getStatusLabel(enquiry.status)}
                                    </span>

                                </div>


                                {/* BUYER INFORMATION */}

                                <div className="buyer-information">

                                    <h3>Buyer Information</h3>

                                    <div className="buyer-details-panel">

                                        <div className="buyer-avatar">
                                            {getBuyerName(enquiry)
                                                .charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <div className="buyer-details-grid">

                                            <div className="buyer-detail-item">

                                                <span>Buyer Name</span>

                                                <strong>
                                                    {getBuyerName(enquiry)}
                                                </strong>

                                            </div>

                                            <div className="buyer-detail-item">

                                                <span>Email Address</span>

                                                <strong>
                                                    {enquiry.buyer_email ||
                                                        "Not provided"}
                                                </strong>

                                            </div>

                                            <div className="buyer-detail-item">

                                                <span>Phone Number</span>

                                                <strong>
                                                    {enquiry.buyer_phone ||
                                                        "Not provided"}
                                                </strong>

                                            </div>

                                        </div>

                                    </div>

                                </div>


                                {/* CONVERSATION SECTION */}

                                <div className="enquiry-conversation">

                                    <h3 className="conversation-heading">
                                        Enquiry Conversation
                                    </h3>


                                    {/* BUYER MESSAGE */}

                                    <div className="buyer-message">

                                        <h3>✉ Buyer's Message</h3>

                                        <p>{enquiry.message}</p>

                                    </div>


                                    {/* PREVIOUS SELLER RESPONSE */}

                                    {enquiry.seller_response && (

                                        <div className="previous-response">

                                            <h3>↩ Your Previous Response</h3>

                                            <p>{enquiry.seller_response}</p>

                                        </div>

                                    )}

                                </div>


                                {/* SELLER RESPONSE FORM */}

                                <div className="seller-reply-section">

                                    <label htmlFor={`response-${enquiry.id}`}>

                                        {enquiry.seller_response
                                            ? "Update Your Response"
                                            : "Write Your Response"}

                                    </label>

                                    <p className="reply-help-text">
                                        Provide a clear and helpful response
                                        to the buyer's enquiry.
                                    </p>

                                    <textarea
                                        id={`response-${enquiry.id}`}
                                        placeholder="Write your response to the buyer..."
                                        rows={4}
                                        value={responses[enquiry.id] || ""}
                                        disabled={savingId !== null}
                                        onChange={(event) =>
                                            handleResponseChange(
                                                enquiry.id,
                                                event.target.value
                                            )
                                        }
                                    />

                                    <div className="response-character-count">
                                        {(responses[enquiry.id] || "").length}
                                        {" "}characters
                                    </div>


                                    {/* ACTIONS */}

                                    <div className="enquiry-action-row">

                                        <div className="enquiry-status-control">

                                            <label htmlFor={`status-${enquiry.id}`}>
                                                Enquiry Status
                                            </label>

                                            <select
                                                id={`status-${enquiry.id}`}
                                                value={enquiry.status}
                                                disabled={savingId !== null}
                                                onChange={(event) =>
                                                    handleStatusChange(
                                                        enquiry.id,
                                                        event.target.value
                                                    )
                                                }
                                            >
                                                <option value="pending">
                                                    Pending
                                                </option>

                                                <option value="responded">
                                                    Responded
                                                </option>

                                                <option value="closed">
                                                    Closed
                                                </option>

                                            </select>

                                        </div>


                                        <button
                                            type="button"
                                            className="send-response-btn"
                                            onClick={() =>
                                                handleSendResponse(enquiry)
                                            }
                                            disabled={
                                                savingId !== null ||
                                                !responses[enquiry.id]?.trim()
                                            }
                                        >
                                            {savingId === enquiry.id
                                                ? "Saving..."
                                                : enquiry.seller_response
                                                    ? "↗ Update Response"
                                                    : "↗ Send Response"}
                                        </button>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                )}


            {/* INFORMATION PANEL */}

            <div className="enquiry-information-panel">

                <h3>About Buyer Enquiries</h3>

                <p>
                    Respond promptly to interested buyers and keep
                    your enquiry statuses updated to maintain
                    professional communication.
                </p>

                <p>
                    Your responses and status changes are saved
                    to your BuildSense seller account.
                </p>

            </div>

        </div>
    );
}

export default BuyerEnquiries;