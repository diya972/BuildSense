
import { useEffect, useState } from "react";
import {
  getProjects,
  getProjectPayments,
  addProjectPayment,
  updatePaymentStatus,
} from "../services/constructionService";

import {
  Wallet,
  Plus,
  RefreshCw,
  IndianRupee,
  Clock,
  AlertCircle,
  CheckCircle,
  Receipt,
  X,
  CalendarDays,
  CreditCard,
} from "lucide-react";

function Payments() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    payment_title: "",
    amount: "",
    payment_date: new Date().toISOString().split("T")[0],
    payment_method: "upi",
    transaction_id: "",
    status: "pending",
    description: "",
  });

  // ======================================
  // PROJECT INFORMATION
  // ======================================

  const selectedProjectData = projects.find(
    (project) => String(project.id) === String(selectedProject)
  );

  // ======================================
  // PAYMENT CALCULATIONS
  // ======================================

  const totalReceived = payments
    .filter((payment) => payment.status === "completed")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const totalPending = payments
    .filter((payment) => payment.status === "pending")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const totalFailed = payments
    .filter((payment) => payment.status === "failed")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  // ======================================
  // PAYMENT TITLE DISPLAY
  // ======================================

  const getPaymentTitle = (title) => {
    if (!title) return "Untitled Payment";

    if (typeof title !== "string") {
      return "Payment record";
    }

    const trimmedTitle = title.trim();

    if (trimmedTitle.startsWith("{") || trimmedTitle.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmedTitle);
        const nestedTitle = parsed?.payments?.[0]?.payment_title;

        if (
          typeof nestedTitle === "string" &&
          nestedTitle.trim() &&
          !nestedTitle.trim().startsWith("{")
        ) {
          return nestedTitle;
        }
      } catch {
        // The stored value is not valid JSON.
      }

      return "Payment title needs correction";
    }

    return trimmedTitle;
  };

  // ======================================
  // LOAD PROJECTS
  // ======================================

  const loadProjects = async () => {
    try {
      setError("");

      const data = await getProjects();
      const projectList = data.projects || [];

      setProjects(projectList);

      if (projectList.length > 0) {
        setSelectedProject((current) =>
          current || String(projectList[0].id)
        );
      }
    } catch (err) {
      setError("Unable to load construction projects.");
    }
  };

  // ======================================
  // LOAD PAYMENTS
  // ======================================

  const loadPayments = async (projectId) => {
    if (!projectId) {
      setPayments([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getProjectPayments(projectId);
      setPayments(Array.isArray(data.payments) ? data.payments : []);
    } catch (err) {
      setError("Unable to load payment records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    loadPayments(selectedProject);
  }, [selectedProject]);

  // ======================================
  // FORM HANDLING
  // ======================================

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      payment_title: "",
      amount: "",
      payment_date: new Date().toISOString().split("T")[0],
      payment_method: "upi",
      transaction_id: "",
      status: "pending",
      description: "",
    });
  };

  // ======================================
  // ADD PAYMENT
  // ======================================

  const handleAddPayment = async (e) => {
    e.preventDefault();

    if (!selectedProject) {
      setError("Please select a construction project.");
      return;
    }

    if (!formData.payment_title.trim()) {
      setError("Please enter a payment title.");
      return;
    }

    if (Number(formData.amount) <= 0) {
      setError("Payment amount must be greater than zero.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await addProjectPayment({
        ...formData,
        project_id: Number(selectedProject),
      });

      if (response.status === "success") {
        setMessage("Payment recorded successfully!");
        setShowModal(false);
        resetForm();

        await loadPayments(selectedProject);
      } else {
        setError(response.message || "Unable to save payment.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save payment."
      );
    } finally {
      setSaving(false);
    }
  };

  // ======================================
  // UPDATE PAYMENT STATUS
  // ======================================

  const handleStatusChange = async (paymentId, newStatus) => {
    try {
      setError("");
      setMessage("");

      await updatePaymentStatus(paymentId, newStatus);

      setMessage("Payment status updated successfully!");

      await loadPayments(selectedProject);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update payment status."
      );
    }
  };

  // ======================================
  // REFRESH
  // ======================================

  const handleRefresh = () => {
    if (selectedProject) {
      setMessage("");
      setError("");
      loadPayments(selectedProject);
    }
  };

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <div className="quotation-page payments-page">

      {/* PAGE HEADER */}
      <div className="quotation-page-header">

        <div>
          <h2>Payments & Revenue Management</h2>

          <p>
            Manage project payments and monitor received revenue.
          </p>
        </div>

        <div className="expenses-header-actions">

          <button
            className="refresh-quotation-btn"
            onClick={handleRefresh}
            disabled={loading || !selectedProject}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="create-quotation-btn"
            onClick={() => {
              setMessage("");
              setError("");
              setShowModal(true);
            }}
            disabled={!selectedProject}
          >
            <Plus size={17} />
            Add Payment
          </button>

        </div>

      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="payment-alert payment-success-alert">
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="payment-alert payment-error-alert">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* PROJECT SELECTOR */}
      <section className="payment-project-panel">

        <div className="payment-project-label">

          <span className="payment-project-icon">
            <CreditCard size={21} />
          </span>

          <div>
            <h3>Select Construction Project</h3>
            <p>
              Choose a project to view its payment records.
            </p>
          </div>

        </div>

        <select
          value={selectedProject}
          onChange={(e) => {
            setMessage("");
            setError("");
            setSelectedProject(e.target.value);
          }}
        >
          {projects.length === 0 && (
            <option value="">No projects available</option>
          )}

          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.project_name}
            </option>
          ))}
        </select>

      </section>

      {/* LOADING */}
      {loading && (
        <div className="payment-loading">
          <RefreshCw size={22} />
          <p>Loading payment records...</p>
        </div>
      )}

      {/* NO PROJECTS */}
      {!loading && projects.length === 0 && (
        <div className="payment-empty">
          <Wallet size={40} />
          <h3>No Projects Found</h3>
          <p>Create a project before recording payments.</p>
        </div>
      )}

      {/* PAYMENT CONTENT */}
      {!loading && selectedProject && (

        <>

          {/* SUMMARY CARDS */}
          <section className="payment-summary-grid">

            <div className="payment-summary-card">

              <span className="payment-summary-icon">
                <IndianRupee size={22} />
              </span>

              <p>Total Received</p>

              <h2>{formatCurrency(totalReceived)}</h2>

              <small>Successfully completed payments</small>

            </div>

            <div className="payment-summary-card">

              <span className="payment-summary-icon payment-gold-icon">
                <Clock size={22} />
              </span>

              <p>Pending Payments</p>

              <h2>{formatCurrency(totalPending)}</h2>

              <small>Payments awaiting completion</small>

            </div>

            <div className="payment-summary-card">

              <span className="payment-summary-icon payment-red-icon">
                <AlertCircle size={22} />
              </span>

              <p>Failed Payments</p>

              <h2>{formatCurrency(totalFailed)}</h2>

              <small>Payments marked as failed</small>

            </div>

            <div className="payment-summary-card">

              <span className="payment-summary-icon payment-purple-icon">
                <Receipt size={22} />
              </span>

              <p>Total Transactions</p>

              <h2>{payments.length}</h2>

              <small>All recorded payment entries</small>

            </div>

          </section>

          {/* PAYMENT HISTORY */}
          <section className="payment-history-panel">

            <div className="payment-history-header">

              <div>
                <h2>Payment History</h2>

                <p>
                  {selectedProjectData
                    ? `Payment records for ${selectedProjectData.project_name}`
                    : "Select a project to view payments."}
                </p>
              </div>

              <span className="payment-record-count">
                {payments.length} Records
              </span>

            </div>

            {payments.length === 0 ? (

              <div className="payment-empty">
                <Receipt size={38} />

                <h3>No Payments Recorded</h3>

                <p>
                  Click Add Payment to record the first project payment.
                </p>
              </div>

            ) : (

              <div className="table-wrapper">

                <table className="requests-table payment-table">

                  <thead>
                    <tr>
                      <th>Payment</th>
                      <th>Date</th>
                      <th>Method</th>
                      <th>Transaction ID</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>

                    {payments.map((payment, index) => (

                      <tr key={payment.id || index}>

                        <td>
                          <strong className="payment-title-text">
                            {getPaymentTitle(payment.payment_title)}
                          </strong>
                        </td>

                        <td>
                          {payment.payment_date
                            ? new Date(
                                `${payment.payment_date}T00:00:00`
                              ).toLocaleDateString("en-IN")
                            : "—"}
                        </td>

                        <td>
                          {payment.payment_method_display ||
                            payment.payment_method ||
                            "—"}
                        </td>

                        <td>
                          {payment.transaction_id || "—"}
                        </td>

                        <td className="payment-amount">
                          {formatCurrency(payment.amount)}
                        </td>

                        <td>
                          <select
                            className={`payment-status-select status-${payment.status}`}
                            value={payment.status}
                            onChange={(e) =>
                              handleStatusChange(
                                payment.id,
                                e.target.value
                              )
                            }
                            disabled={!payment.id}
                          >
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                            <option value="failed">Failed</option>
                          </select>
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        </>

      )}

      {/* ADD PAYMENT MODAL */}
      {showModal && (

        <div
          className="modal-overlay"
          onClick={() => {
            if (!saving) {
              setShowModal(false);
              resetForm();
            }
          }}
        >

          <div
            className="request-modal expense-modal payment-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <div>
                <h2>Add New Payment</h2>
                <p>Enter the details of your project payment.</p>
              </div>

              <button
                className="modal-close"
                type="button"
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                disabled={saving}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleAddPayment}>

              <div className="modal-body">

                <label>Payment Title *</label>

                <input
                  type="text"
                  name="payment_title"
                  placeholder="e.g. Foundation Payment"
                  value={formData.payment_title}
                  onChange={handleInputChange}
                  required
                />

                <label>Amount (₹) *</label>

                <input
                  type="number"
                  name="amount"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter payment amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  required
                />

                <label>
                  <CalendarDays size={14} />
                  Payment Date *
                </label>

                <input
                  type="date"
                  name="payment_date"
                  value={formData.payment_date}
                  onChange={handleInputChange}
                  required
                />

                <label>Payment Method *</label>

                <select
                  name="payment_method"
                  value={formData.payment_method}
                  onChange={handleInputChange}
                  required
                >
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                  <option value="card">Card</option>
                </select>

                <label>Transaction ID</label>

                <input
                  type="text"
                  name="transaction_id"
                  placeholder="Enter transaction ID (optional)"
                  value={formData.transaction_id}
                  onChange={handleInputChange}
                />

                <label>Payment Status *</label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  required
                >
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="failed">Failed</option>
                </select>

                <label>Description</label>

                <textarea
                  name="description"
                  rows="3"
                  placeholder="Enter payment details..."
                  value={formData.description}
                  onChange={handleInputChange}
                />

              </div>

              <div className="modal-footer">

                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="create-quotation-btn"
                  disabled={saving}
                >
                  <Plus size={16} />
                  {saving ? "Saving..." : "Save Payment"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Payments;
