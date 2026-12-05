
import { useEffect, useState } from "react";

import {
  getQuotations,
  getConstructionRequests,
  createQuotation,
  updateQuotationStatus,
} from "../services/constructionService";

import {
  FileText,
  Plus,
  RefreshCw,
  Eye,
  X,
  Calculator,
} from "lucide-react";

function Quotations() {
  const [quotations, setQuotations] = useState([]);
  const [requests, setRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [requestLoading, setRequestLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    request_id: "",
    material_cost: "",
    labour_cost: "",
    other_charges: "0",
    quotation_validity: "",
    description: "",
  });

  // Load Quotations
  const loadQuotations = async () => {
    try {
      setLoading(true);

      const data = await getQuotations();

      setQuotations(data.quotations || []);
    } catch (error) {
      console.error("Unable to load quotations:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load Construction Requests
  const loadRequests = async () => {
    try {
      setRequestLoading(true);

      const data = await getConstructionRequests();

      setRequests(data.requests || []);
    } catch (error) {
      console.error("Unable to load construction requests:", error);
    } finally {
      setRequestLoading(false);
    }
  };

  useEffect(() => {
    loadQuotations();
    loadRequests();
  }, []);

  // Calculate Total Amount
  const materialCost = Number(formData.material_cost) || 0;
  const labourCost = Number(formData.labour_cost) || 0;
  const otherCharges = Number(formData.other_charges) || 0;

  const totalAmount =
    materialCost + labourCost + otherCharges;

  const formatAmount = (amount) =>
    Number(amount).toLocaleString("en-IN");

  // Handle Form Input
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Open Create Form
  const openCreateForm = () => {
    setFormData({
      request_id: "",
      material_cost: "",
      labour_cost: "",
      other_charges: "0",
      quotation_validity: "",
      description: "",
    });

    setErrorMessage("");
    setShowForm(true);

    loadRequests();
  };

  // Save Quotation
  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");

    if (!formData.request_id) {
      setErrorMessage("Please select a construction request.");
      return;
    }

    if (
      formData.material_cost === "" ||
      formData.labour_cost === "" ||
      formData.other_charges === ""
    ) {
      setErrorMessage("Please enter all quotation costs.");
      return;
    }

    if (
      materialCost < 0 ||
      labourCost < 0 ||
      otherCharges < 0
    ) {
      setErrorMessage("Costs cannot be negative.");
      return;
    }

    if (totalAmount <= 0) {
      setErrorMessage("Total quotation amount must be greater than zero.");
      return;
    }

    if (!formData.quotation_validity) {
      setErrorMessage("Please select quotation validity date.");
      return;
    }

    try {
      setSaving(true);

      const response = await createQuotation({
        ...formData,
        material_cost: materialCost,
        labour_cost: labourCost,
        other_charges: otherCharges,
      });

      if (response.status === "success") {
        alert("Quotation created successfully!");

        setShowForm(false);

        await loadQuotations();
      }
    } catch (error) {
      console.error("Quotation creation failed:", error);

      setErrorMessage(
        error.response?.data?.message ||
        "Unable to create quotation. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };


  // Update Quotation Status
  const handleQuotationStatusUpdate = async (quotationId, newStatus) => {
    try {
      const response = await updateQuotationStatus(
        quotationId,
        newStatus
      );

      if (response.status === "success") {
        alert("Quotation status updated successfully!");
        await loadQuotations();

        setSelectedQuotation((previous) =>
          previous && previous.id === quotationId
            ? { ...previous, status: newStatus }
            : previous
        );
      }
    } catch (error) {
      console.error("Quotation status update failed:", error);

      alert(
        error.response?.data?.message ||
        "Unable to update quotation status."
      );
    }
  };

  // Today's date for validity field
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="quotation-page">

      {/* Page Header */}
      <div className="quotation-page-header">

        <div>
          <h1>Quotation Management</h1>

          <p>
            Prepare, manage and track construction quotations.
          </p>
        </div>

        <button
          className="create-quotation-btn"
          onClick={openCreateForm}
        >
          <Plus size={18} />
          Create Quotation
        </button>

      </div>

      {/* Summary Cards */}
      <div className="quotation-summary">

        <div className="quotation-summary-card">
          <FileText size={22} />

          <h3>Total Quotations</h3>

          <h2>{loading ? "..." : quotations.length}</h2>
        </div>

        <div className="quotation-summary-card">
          <RefreshCw size={22} />

          <h3>Draft Quotations</h3>

          <h2>
            {quotations.filter(
              (q) => q.status === "draft"
            ).length}
          </h2>
        </div>

        <div className="quotation-summary-card">
          <FileText size={22} />

          <h3>Sent Quotations</h3>

          <h2>
            {quotations.filter(
              (q) => q.status === "sent"
            ).length}
          </h2>
        </div>

        <div className="quotation-summary-card">
          <FileText size={22} />

          <h3>Approved Quotations</h3>

          <h2>
            {quotations.filter(
              (q) => q.status === "approved"
            ).length}
          </h2>
        </div>

      </div>

      {/* Quotation Table */}
      <div className="quotation-table-section">

        <div className="quotation-table-header">

          <h2>All Quotations</h2>

          <button
            className="refresh-quotation-btn"
            onClick={loadQuotations}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>

        {loading ? (

          <p>Loading quotations...</p>

        ) : quotations.length === 0 ? (

          <div className="quotation-empty">

            <FileText size={42} />

            <h3>No Quotations Found</h3>

            <p>
              Create a quotation for a construction request
              to get started.
            </p>

          </div>

        ) : (

          <div className="table-wrapper">

            <table className="requests-table">

              <thead>
                <tr>
                  <th>Quotation ID</th>
                  <th>Buyer Name</th>
                  <th>Property Type</th>
                  <th>Material Cost</th>
                  <th>Labour Cost</th>
                  <th>Total Amount</th>
                  <th>Validity</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {quotations.map((item) => (

                  <tr key={item.id}>

                    <td>QT-{item.id}</td>

                    <td>{item.buyer_name}</td>

                    <td>{item.property_type}</td>

                    <td>
                      ₹{formatAmount(item.material_cost)}
                    </td>

                    <td>
                      ₹{formatAmount(item.labour_cost)}
                    </td>

                    <td>
                      ₹{formatAmount(item.total_amount)}
                    </td>

                    <td>{item.quotation_validity}</td>

                    <td>
                      <span
                        className={`status-badge status-${item.status}`}
                      >
                        {item.status.charAt(0).toUpperCase() +
                          item.status.slice(1)}
                      </span>
                    </td>

                    <td>
                      <button
                        className="view-details-btn"
                        onClick={() => setSelectedQuotation(item)}
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* Create Quotation Modal */}
      {showForm && (

        <div className="modal-overlay">

          <div className="request-modal quotation-modal">

            <div className="modal-header">

              <div>
                <h2>Create New Quotation</h2>

                <p>Prepare a construction quotation for a buyer.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="modal-body">

                {/* Construction Request */}
                <div className="quotation-form-group">

                  <label>Construction Request *</label>

                  <select
                    name="request_id"
                    value={formData.request_id}
                    onChange={handleInputChange}
                    required
                  >

                    <option value="">
                      Select Construction Request
                    </option>

                    {requests.map((item) => (

                      <option
                        key={item.id}
                        value={item.id}
                      >
                        #{item.id} - {item.buyer_name} - {item.property_type}
                      </option>

                    ))}

                  </select>

                  {requestLoading && (
                    <small>Loading construction requests...</small>
                  )}

                  {!requestLoading && requests.length === 0 && (
                    <small>No construction requests available.</small>
                  )}

                </div>

                {/* Cost Details */}
                <h3 className="quotation-form-heading">
                  Quotation Cost Details
                </h3>

                <div className="quotation-form-group">

                  <label>Material Cost (₹) *</label>

                  <input
                    type="number"
                    name="material_cost"
                    value={formData.material_cost}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    placeholder="Enter material cost"
                    required
                  />

                </div>

                <div className="quotation-form-group">

                  <label>Labour Cost (₹) *</label>

                  <input
                    type="number"
                    name="labour_cost"
                    value={formData.labour_cost}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    placeholder="Enter labour cost"
                    required
                  />

                </div>

                <div className="quotation-form-group">

                  <label>Other Charges (₹)</label>

                  <input
                    type="number"
                    name="other_charges"
                    value={formData.other_charges}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    placeholder="Enter other charges"
                    required
                  />

                </div>

                {/* Total Amount */}
                <div className="quotation-total-box">

                  <div>
                    <Calculator size={22} />

                    <span>Total Quotation Amount</span>
                  </div>

                  <h2>
                    ₹{formatAmount(totalAmount.toFixed(2))}
                  </h2>

                </div>

                {/* Validity */}
                <div className="quotation-form-group">

                  <label>Quotation Validity Date *</label>

                  <input
                    type="date"
                    name="quotation_validity"
                    value={formData.quotation_validity}
                    onChange={handleInputChange}
                    min={today}
                    required
                  />

                </div>

                {/* Description */}
                <div className="quotation-form-group">

                  <label>Quotation Description</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Enter quotation details, materials, work specifications..."
                    rows="4"
                  />

                </div>

                {/* Error Message */}
                {errorMessage && (

                  <div className="quotation-error">
                    {errorMessage}
                  </div>

                )}

              </div>

              {/* Form Buttons */}
              <div className="modal-footer">

                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="create-quotation-btn"
                  disabled={saving || requestLoading || requests.length === 0}
                >
                  {saving ? "Saving..." : "Save Quotation"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* View Quotation Modal */}
      {selectedQuotation && (

        <div className="modal-overlay">

          <div className="request-modal">

            <div className="modal-header">

              <h2>Quotation Details</h2>

              <button
                className="modal-close"
                onClick={() => setSelectedQuotation(null)}
              >
                <X size={20} />
              </button>

            </div>

            <div className="modal-body">

              <p>
                <strong>Quotation ID:</strong>{" "}
                QT-{selectedQuotation.id}
              </p>

              <p>
                <strong>Buyer Name:</strong>{" "}
                {selectedQuotation.buyer_name}
              </p>

              <p>
                <strong>Property Type:</strong>{" "}
                {selectedQuotation.property_type}
              </p>

              <p>
                <strong>Material Cost:</strong>{" "}
                ₹{formatAmount(selectedQuotation.material_cost)}
              </p>

              <p>
                <strong>Labour Cost:</strong>{" "}
                ₹{formatAmount(selectedQuotation.labour_cost)}
              </p>

              <p>
                <strong>Other Charges:</strong>{" "}
                ₹{formatAmount(selectedQuotation.other_charges)}
              </p>

              <p>
                <strong>Total Amount:</strong>{" "}
                ₹{formatAmount(selectedQuotation.total_amount)}
              </p>

              <p>
                <strong>Validity:</strong>{" "}
                {selectedQuotation.quotation_validity}
              </p>

              
<div className="quotation-form-group">
  <label>Update Quotation Status</label>

  <select
    value={selectedQuotation.status}
    onChange={(e) =>
      handleQuotationStatusUpdate(
        selectedQuotation.id,
        e.target.value
      )
    }
  >
        <option value="draft">Draft</option>
        <option value="sent">Sent</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
      </select>
    </div>


              <div className="requirements-box">

                <strong>Description</strong>

                <p>
                  {selectedQuotation.description || "No description provided."}
                </p>

              </div>

            </div>

            <div className="modal-footer">

              <button
                className="modal-close-btn"
                onClick={() => setSelectedQuotation(null)}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Quotations;
