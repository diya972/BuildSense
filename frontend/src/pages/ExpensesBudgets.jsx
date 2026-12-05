import React, { useEffect, useState } from "react";

import {
  getProjects,
  getProjectExpenses,
  addProjectExpense,
} from "../services/constructionService";

import {
  Wallet,
  Plus,
  RefreshCw,
  IndianRupee,
  TrendingUp,
  Receipt,
  CalendarDays,
  X,
  CheckCircle2,
  AlertCircle,
  FolderKanban,
} from "lucide-react";

const categories = [
  { value: "materials", label: "Materials" },
  { value: "labour", label: "Labour" },
  { value: "equipment", label: "Equipment" },
  { value: "transport", label: "Transport" },
  { value: "other", label: "Other" },
];

function ExpensesBudgets() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [expenses, setExpenses] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    expense_title: "",
    category: "materials",
    amount: "",
    expense_date: new Date().toISOString().split("T")[0],
    description: "",
  });

  // ======================================
  // LOAD PROJECTS
  // ======================================

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      loadExpenses(selectedProject);
    } else {
      setExpenses([]);
    }
  }, [selectedProject]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProjects();
      const projectList = data.projects || [];

      setProjects(projectList);

      if (projectList.length > 0) {
        setSelectedProject(String(projectList[0].id));
      }
    } catch (err) {
      setError("Unable to load construction projects.");
    } finally {
      setLoading(false);
    }
  };

  // ======================================
  // LOAD EXPENSES
  // ======================================

  const loadExpenses = async (projectId) => {
    try {
      setLoading(true);
      setError("");

      const data = await getProjectExpenses(projectId);
      setExpenses(data.expenses || []);
    } catch (err) {
      setError("Unable to load project expenses.");
    } finally {
      setLoading(false);
    }
  };

  // ======================================
  // PROJECT AND BUDGET CALCULATIONS
  // ======================================

  const selectedProjectData = projects.find(
    (project) => String(project.id) === String(selectedProject)
  );

  const totalBudget = Number(
    selectedProjectData?.project_budget || 0
  );

  const totalExpenses = expenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const remainingBudget = totalBudget - totalExpenses;

  const budgetUsedPercentage =
    totalBudget > 0
      ? Math.min((totalExpenses / totalBudget) * 100, 100)
      : 0;

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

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

  // ======================================
  // ADD EXPENSE
  // ======================================

  const handleAddExpense = async (e) => {
    e.preventDefault();

    if (!selectedProject) {
      setError("Please select a construction project.");
      return;
    }

    if (
      !formData.expense_title.trim() ||
      !formData.amount ||
      !formData.expense_date
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(formData.amount) <= 0) {
      setError("Expense amount must be greater than zero.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await addProjectExpense({
        project_id: Number(selectedProject),
        expense_title: formData.expense_title.trim(),
        category: formData.category,
        amount: Number(formData.amount),
        expense_date: formData.expense_date,
        description: formData.description,
      });

      setMessage("Expense added successfully!");

      setFormData({
        expense_title: "",
        category: "materials",
        amount: "",
        expense_date: new Date().toISOString().split("T")[0],
        description: "",
      });

      setShowForm(false);

      await loadExpenses(selectedProject);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add expense."
      );
    } finally {
      setSaving(false);
    }
  };

  // ======================================
  // REFRESH EXPENSES
  // ======================================

  const handleRefresh = () => {
    if (selectedProject) {
      setMessage("");
      loadExpenses(selectedProject);
    }
  };

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <div className="quotation-page expenses-budget-page">

      {/* PAGE HEADER */}
      <div className="quotation-page-header">

        <div>
          <h2>Expenses & Budget Management</h2>

          <p>
            Monitor construction costs and manage project spending.
          </p>
        </div>

        <div className="expenses-header-actions">

          <button
            className="refresh-quotation-btn"
            onClick={handleRefresh}
            disabled={!selectedProject || loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="create-quotation-btn"
            onClick={() => {
              setError("");
              setMessage("");
              setShowForm(true);
            }}
            disabled={!selectedProject}
          >
            <Plus size={17} />
            Add Expense
          </button>

        </div>

      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="expense-alert expense-success-alert">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="expense-alert expense-error-alert">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* PROJECT SELECTOR */}
      <section className="expense-project-panel">

        <div className="expense-project-label">
          <span className="expense-section-icon">
            <FolderKanban size={20} />
          </span>

          <div>
            <h3>Select Construction Project</h3>
            <p>Choose a project to view its budget and expenses.</p>
          </div>
        </div>

        <select
          id="expense-project"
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
        <div className="expense-loading">
          <RefreshCw size={22} />
          <p>Loading expense information...</p>
        </div>
      )}

      {/* NO PROJECTS */}
      {!loading && projects.length === 0 && (
        <div className="progress-empty">
          <Wallet size={40} />
          <h3>No Projects Found</h3>
          <p>Create a project before adding expenses.</p>
        </div>
      )}

      {/* PROJECT FINANCIAL INFORMATION */}
      {!loading && selectedProject && (

        <>

          {/* SUMMARY CARDS */}
          <section className="expense-summary-grid">

            <div className="expense-summary-card">

              <span className="expense-summary-icon">
                <Wallet size={22} />
              </span>

              <p>Project Budget</p>

              <h2>{formatCurrency(totalBudget)}</h2>

              <small>Approved project budget</small>

            </div>

            <div className="expense-summary-card">

              <span className="expense-summary-icon expense-icon-gold">
                <Receipt size={22} />
              </span>

              <p>Total Expenses</p>

              <h2>{formatCurrency(totalExpenses)}</h2>

              <small>Recorded project spending</small>

            </div>

            <div className="expense-summary-card">

              <span className="expense-summary-icon expense-icon-green">
                <TrendingUp size={22} />
              </span>

              <p>Remaining Budget</p>

              <h2 className={remainingBudget < 0 ? "budget-exceeded" : ""}>
                {formatCurrency(remainingBudget)}
              </h2>

              <small>
                {remainingBudget < 0
                  ? "Budget exceeded"
                  : "Available balance"}
              </small>

            </div>

          </section>

          {/* BUDGET UTILIZATION */}
          <section className="expense-utilization-panel">

            <div className="expense-utilization-heading">

              <div>
                <h3>Budget Utilization</h3>
                <p>Track how much of your project budget has been used.</p>
              </div>

              <strong>
                {Math.round(budgetUsedPercentage)}%
              </strong>

            </div>

            <div className="expense-progress-track">
              <div
                className="expense-progress-fill"
                style={{
                  width: `${budgetUsedPercentage}%`,
                }}
              />
            </div>

            <div className="expense-progress-labels">
              <span>
                Spent: {formatCurrency(totalExpenses)}
              </span>

              <span>
                Budget: {formatCurrency(totalBudget)}
              </span>
            </div>

          </section>

          {/* EXPENSE HISTORY */}
          <section className="content-section expense-history-section">

            <div className="expense-history-header">

              <div>
                <h2>Expense History</h2>

                <p>
                  All recorded expenses for this project.
                </p>
              </div>

              <span className="expense-count">
                {expenses.length} Records
              </span>

            </div>

            {expenses.length === 0 ? (

              <div className="progress-empty">
                <Receipt size={38} />

                <h3>No Expenses Recorded</h3>

                <p>
                  Click Add Expense to record your first project expense.
                </p>
              </div>

            ) : (

              <div className="table-wrapper">

                <table className="requests-table expense-table">

                  <thead>
                    <tr>
                      <th>Expense</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Description</th>
                    </tr>
                  </thead>

                  <tbody>

                    {expenses.map((item) => (

                      <tr key={item.id}>

                        <td>
                          <strong>{item.expense_title}</strong>
                        </td>

                        <td>
                          <span className="expense-category">
                            {item.category_display}
                          </span>
                        </td>

                        <td>
                          {new Date(
                            `${item.expense_date}T00:00:00`
                          ).toLocaleDateString("en-IN")}
                        </td>

                        <td className="expense-amount">
                          {formatCurrency(item.amount)}
                        </td>

                        <td>
                          {item.description || "—"}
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

      {/* ADD EXPENSE MODAL */}
      {showForm && (

        <div
          className="modal-overlay"
          onClick={() => {
            if (!saving) setShowForm(false);
          }}
        >

          <div
            className="request-modal expense-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <div>
                <h2>Add New Expense</h2>
                <p>Enter the details of your project expense.</p>
              </div>

              <button
                className="modal-close"
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleAddExpense}>

              <div className="modal-body">

                <label>Expense Title *</label>

                <input
                  type="text"
                  name="expense_title"
                  placeholder="e.g. Cement Purchase"
                  value={formData.expense_title}
                  onChange={handleInputChange}
                  required
                />

                <label>Expense Category *</label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  {categories.map((category) => (
                    <option
                      key={category.value}
                      value={category.value}
                    >
                      {category.label}
                    </option>
                  ))}
                </select>

                <label>Amount (₹) *</label>

                <input
                  type="number"
                  name="amount"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter expense amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  required
                />

                <label>
                  <CalendarDays size={14} />
                  Expense Date *
                </label>

                <input
                  type="date"
                  name="expense_date"
                  value={formData.expense_date}
                  onChange={handleInputChange}
                  required
                />

                <label>Description</label>

                <textarea
                  name="description"
                  rows="3"
                  placeholder="Add expense details..."
                  value={formData.description}
                  onChange={handleInputChange}
                />

              </div>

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
                  disabled={saving}
                >
                  <Plus size={16} />
                  {saving ? "Saving..." : "Save Expense"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default ExpensesBudgets;