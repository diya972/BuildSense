import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import {
  getConstructionRequests,
  updateConstructionRequestStatus,
  getQuotations,
  getProjects,
  getProjectPayments,
  getProjectExpenses,
} from "./services/constructionService";

import {
  LayoutDashboard,
  ClipboardList,
  FileText,
  Building2,
  Wallet,
  TrendingUp,
  CreditCard,
  Bell,
  User,
  Search,
  ArrowRight,
  RefreshCw,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  Clock3,
  IndianRupee,
} from "lucide-react";

import Quotations from "./pages/Quotations.jsx";
import MyProjects from "./pages/MyProjects.jsx";
import ProgressTracking from "./pages/ProgressTracking.jsx";
import ExpensesBudgets from "./pages/ExpensesBudgets.jsx";
import Payments from "./pages/Payments.jsx";
import Notifications from "./pages/Notifications.jsx";
import MyProfile from "./pages/MyProfile.jsx";

import "./App.css";

// ======================================
// ANIMATED NUMBER
// ======================================

function AnimatedNumber({ value = 0, currency = false }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const duration = 700;
    const steps = 30;
    const increment = target / steps;
    let current = 0;

    const interval = setInterval(() => {
      current += increment;

      if (current >= target) {
        current = target;
        clearInterval(interval);
      }

      setDisplayValue(Math.round(current));
    }, duration / steps);

    return () => clearInterval(interval);
  }, [value]);

  return (
    <>
      {currency
        ? `₹${displayValue.toLocaleString("en-IN")}`
        : displayValue.toLocaleString("en-IN")}
    </>
  );
}

// ======================================
// MAIN APP
// ======================================

function App() {
  const [apiStatus, setApiStatus] = useState("Checking...");
  const [activePage, setActivePage] = useState("Dashboard");

  // Sidebar
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Refresh
  const [refreshing, setRefreshing] = useState(false);

  // Toast notification
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success",
  });

  // Company Profile
  const [companyProfile, setCompanyProfile] = useState(null);

  // Construction Requests
  const [requests, setRequests] = useState([]);
  const [requestLoading, setRequestLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [requestSearch, setRequestSearch] = useState("");
  const [requestFilter, setRequestFilter] = useState("all");
  const [updatingRequest, setUpdatingRequest] = useState(false);

  // Quotations
  const [quotations, setQuotations] = useState([]);
  const [quotationLoading, setQuotationLoading] = useState(true);

  // Projects
  const [projects, setProjects] = useState([]);
  const [projectLoading, setProjectLoading] = useState(true);

  // Payments
  const [payments, setPayments] = useState([]);
  const [paymentLoading, setPaymentLoading] = useState(true);

  // Expenses
  const [expenses, setExpenses] = useState([]);
  const [expenseLoading, setExpenseLoading] = useState(true);

  // ======================================
  // TOAST MESSAGE
  // ======================================

  const showToast = (message, type = "success") => {
    setToast({
      visible: true,
      message,
      type,
    });
  };

  useEffect(() => {
    if (!toast.visible) return;

    const timer = setTimeout(() => {
      setToast((previous) => ({
        ...previous,
        visible: false,
      }));
    }, 3500);

    return () => clearTimeout(timer);
  }, [toast]);

  // ======================================
  // DASHBOARD CALCULATIONS
  // ======================================

  const activeProjects = projects.filter(
    (item) => item.status === "in_progress"
  ).length;

  const completedProjects = projects.filter(
    (item) => item.status === "completed"
  ).length;

  const pendingQuotations = quotations.filter(
    (item) => item.status === "sent"
  ).length;

  const totalPayments = payments
    .filter((item) => item.status === "completed")
    .reduce((total, item) => total + Number(item.amount || 0), 0);

  const totalExpenses = expenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const totalProjectBudget = projects.reduce(
    (total, item) => total + Number(item.project_budget || 0),
    0
  );

  const remainingBudget = totalProjectBudget - totalExpenses;

  // ======================================
  // SEARCH AND FILTER
  // ======================================

  const filteredRequests = requests.filter((item) => {
    const search = requestSearch.trim().toLowerCase();

    const searchableValues = [
      item.buyer_name,
      item.property_type,
      item.construction_location,
      item.buyer_email,
    ];

    const matchesSearch =
      !search ||
      searchableValues.some((value) =>
        String(value || "").toLowerCase().includes(search)
      );

    const matchesStatus =
      requestFilter === "all" || item.status === requestFilter;

    return matchesSearch && matchesStatus;
  });

  // Construction request summary counts
  const requestCounts = {
    total: requests.length,

    pending: requests.filter(
      (item) => item.status === "pending"
    ).length,

    accepted: requests.filter(
      (item) => item.status === "accepted"
    ).length,

    completed: requests.filter(
      (item) => item.status === "completed"
    ).length,
  };

  // ======================================
  // LOAD DASHBOARD DATA
  // ======================================

  const refreshDashboard = useCallback(async () => {
    setRefreshing(true);

    try {
      const results = await Promise.allSettled([
        getConstructionRequests(),
        getQuotations(),
        getProjects(),
        getProjectPayments(),
        getProjectExpenses(),
        axios.get("http://127.0.0.1:8000/api/company-profile/"),
        axios.get("http://127.0.0.1:8000/api/"),
      ]);

      const [
        requestResult,
        quotationResult,
        projectResult,
        paymentResult,
        expenseResult,
        profileResult,
        apiResult,
      ] = results;

      if (requestResult.status === "fulfilled") {
        setRequests(requestResult.value.requests || []);
      }

      if (quotationResult.status === "fulfilled") {
        setQuotations(quotationResult.value.quotations || []);
      }

      if (projectResult.status === "fulfilled") {
        setProjects(projectResult.value.projects || []);
      }

      if (paymentResult.status === "fulfilled") {
        setPayments(paymentResult.value.payments || []);
      }

      if (expenseResult.status === "fulfilled") {
        setExpenses(expenseResult.value.expenses || []);
      }

      if (profileResult.status === "fulfilled") {
        setCompanyProfile(profileResult.value.data.profile);
      }

      setApiStatus(
        apiResult.status === "fulfilled"
          ? "Connected"
          : "Disconnected"
      );

      if (requestResult.status === "rejected") {
        console.error("Requests loading error:", requestResult.reason);
      }

      if (quotationResult.status === "rejected") {
        console.error("Quotations loading error:", quotationResult.reason);
      }

      if (projectResult.status === "rejected") {
        console.error("Projects loading error:", projectResult.reason);
      }

      if (paymentResult.status === "rejected") {
        console.error("Payments loading error:", paymentResult.reason);
      }

      if (expenseResult.status === "rejected") {
        console.error("Expenses loading error:", expenseResult.reason);
      }

      if (profileResult.status === "rejected") {
        console.error("Profile loading error:", profileResult.reason);
      }

      setRequestLoading(false);
      setQuotationLoading(false);
      setProjectLoading(false);
      setPaymentLoading(false);
      setExpenseLoading(false);

      const failed = results.filter(
        (result) => result.status === "rejected"
      ).length;

      if (failed === 0) {
        showToast("Dashboard data refreshed successfully!");
      } else {
        showToast("Some dashboard data could not be refreshed.", "error");
      }
    } catch (error) {
      console.error("Dashboard refresh error:", error);
      setApiStatus("Disconnected");
      showToast("Unable to refresh dashboard data.", "error");
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Initial loading
  useEffect(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  // ======================================
  // UPDATE CONSTRUCTION REQUEST STATUS
  // ======================================

  const handleStatusUpdate = async (requestId, newStatus) => {
    setUpdatingRequest(true);

    try {
      await updateConstructionRequestStatus(requestId, newStatus);

      setRequests((previousRequests) =>
        previousRequests.map((item) =>
          item.id === requestId
            ? { ...item, status: newStatus }
            : item
        )
      );

      setSelectedRequest((previousRequest) =>
        previousRequest && previousRequest.id === requestId
          ? { ...previousRequest, status: newStatus }
          : previousRequest
      );

      showToast("Request status updated successfully!");
    } catch (error) {
      console.error("Status update error:", error);
      showToast("Unable to update request status.", "error");
    } finally {
      setUpdatingRequest(false);
    }
  };

  // ======================================
  // SIDEBAR MENU
  // ======================================

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Construction Requests", icon: ClipboardList },
    { name: "Quotations", icon: FileText },
    { name: "My Projects", icon: Building2 },
    { name: "Expenses & Budgets", icon: Wallet },
    { name: "Progress Tracking", icon: TrendingUp },
    { name: "Payments", icon: CreditCard },
    { name: "Notifications", icon: Bell },
    { name: "My Profile", icon: User },
  ];

  const navigateTo = (page) => {
    setActivePage(page);
    setSelectedRequest(null);
  };

  // ======================================
  // STATISTIC CARDS
  // ======================================

  const statistics = [
    {
      title: "Total Requests",
      value: requests.length,
      loading: requestLoading,
      description: "Construction requests received",
      icon: ClipboardList,
      page: "Construction Requests",
    },
    {
      title: "Pending Quotations",
      value: pendingQuotations,
      loading: quotationLoading,
      description: "Quotations awaiting approval",
      icon: FileText,
      page: "Quotations",
    },
    {
      title: "Active Projects",
      value: activeProjects,
      loading: projectLoading,
      description: "Ongoing construction projects",
      icon: Building2,
      page: "My Projects",
    },
    {
      title: "Total Payments",
      value: totalPayments,
      loading: paymentLoading,
      currency: true,
      description: "Payments received",
      icon: CreditCard,
      page: "Payments",
    },
    {
      title: "Total Projects",
      value: projects.length,
      loading: projectLoading,
      description: "All construction projects",
      icon: Building2,
      page: "My Projects",
    },
    {
      title: "Completed Projects",
      value: completedProjects,
      loading: projectLoading,
      description: "Successfully completed projects",
      icon: CheckCircle2,
      page: "My Projects",
    },
    {
      title: "Total Expenses",
      value: totalExpenses,
      loading: expenseLoading,
      currency: true,
      description: "Total project expenses",
      icon: Wallet,
      page: "Expenses & Budgets",
    },
    {
      title: "Remaining Budget",
      value: remainingBudget,
      loading: projectLoading || expenseLoading,
      currency: true,
      description: "Budget remaining across projects",
      icon: IndianRupee,
      page: "Expenses & Budgets",
    },
  ];

  // ======================================
  // REQUEST TABLE
  // ======================================

  const requestTable = (
    <section className="content-section construction-requests-page">

      {/* SUMMARY CARDS - ONLY ON CONSTRUCTION REQUESTS PAGE */}
      {activePage === "Construction Requests" && (
        <div className="request-summary-grid">

          <div className="request-summary-card">
            <span className="request-summary-icon">
              <ClipboardList size={22} />
            </span>
            <p>Total Requests</p>
            <h2>{requestCounts.total}</h2>
            <small>All buyer requests received</small>
          </div>

          <div className="request-summary-card">
            <span className="request-summary-icon pending-icon">
              <Clock3 size={22} />
            </span>
            <p>Pending Requests</p>
            <h2>{requestCounts.pending}</h2>
            <small>Awaiting review</small>
          </div>

          <div className="request-summary-card">
            <span className="request-summary-icon accepted-icon">
              <CheckCircle2 size={22} />
            </span>
            <p>Accepted Requests</p>
            <h2>{requestCounts.accepted}</h2>
            <small>Approved construction requests</small>
          </div>

          <div className="request-summary-card">
            <span className="request-summary-icon completed-icon">
              <CheckCircle2 size={22} />
            </span>
            <p>Completed Requests</p>
            <h2>{requestCounts.completed}</h2>
            <small>Successfully completed</small>
          </div>

        </div>
      )}

      <div className="requests-section-heading">
        <div>
          <span className="section-eyebrow">LATEST ACTIVITY</span>
          <h2>
            {activePage === "Dashboard"
              ? "Recent Construction Requests"
              : "Construction Requests"}
          </h2>
          <p>Search requests or filter them by their current status.</p>
        </div>

        <span className="request-result-count">
          {filteredRequests.length} of {requests.length} requests
        </span>
      </div>

      <div className="request-toolbar">

        <label className="request-search-box">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search buyer, property or location..."
            value={requestSearch}
            onChange={(e) => setRequestSearch(e.target.value)}
          />
        </label>

        <select
          className="request-filter-select"
          value={requestFilter}
          onChange={(e) => setRequestFilter(e.target.value)}
          aria-label="Filter requests by status"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="reviewing">Reviewing</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="completed">Completed</option>
        </select>

        <button
          className="request-reset-btn"
          type="button"
          onClick={() => {
            setRequestSearch("");
            setRequestFilter("all");
          }}
        >
          <RefreshCw size={15} />
          Reset
        </button>

      </div>

      {requestLoading ? (

        <div className="empty-state">
          <RefreshCw className="loading-icon" size={25} />
          <p>Loading construction requests...</p>
        </div>

      ) : filteredRequests.length === 0 ? (

        <div className="empty-state">
          <ClipboardList size={32} />
          <h3>No requests found</h3>
          <p>
            {requests.length === 0
              ? "Construction requests will appear here."
              : "Try changing your search or filter."}
          </p>
        </div>

      ) : (

        <div className="table-wrapper">

          <table className="requests-table">

            <thead>
              <tr>
                <th>Buyer Name</th>
                <th>Property Type</th>
                <th>Location</th>
                <th>Estimated Budget</th>
                <th>Status</th>
                <th>Request Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredRequests.map((item) => (

                <tr key={item.id}>

                  <td>{item.buyer_name}</td>

                  <td>{item.property_type}</td>

                  <td>{item.construction_location}</td>

                  <td>
                    ₹{Number(item.estimated_budget || 0).toLocaleString("en-IN")}
                  </td>

                  <td>
                    <span className={`status-badge status-${item.status}`}>
                      {item.status}
                    </span>
                  </td>

                  <td>
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString("en-IN")
                      : "—"}
                  </td>

                  <td>
                    <button
                      className="view-details-btn"
                      onClick={() => setSelectedRequest(item)}
                    >
                      View Details
                    </button>
                  </td>

                </tr>

              ))}
            </tbody>

          </table>

        </div>

      )}

    </section>
  );

  // ======================================
  // PAGE CONTENT
  // ======================================

  const renderPage = () => {
    switch (activePage) {
      case "Construction Requests":
        return requestTable;

      case "Quotations":
        return <Quotations />;

      case "My Projects":
        return <MyProjects />;

      case "Expenses & Budgets":
        return <ExpensesBudgets />;

      case "Progress Tracking":
        return <ProgressTracking />;

      case "Payments":
        return <Payments />;

      case "Notifications":
        return <Notifications />;

      case "My Profile":
        return <MyProfile />;

      default:
        return (
          <>

            {/* WELCOME BANNER */}
            <section className="welcome-section">
              <div>
                <span className="section-eyebrow">
                  CONSTRUCTION MANAGEMENT WORKSPACE
                </span>

                <h1>Construction Company Dashboard</h1>

                <p>
                  Manage construction requests, quotations, projects,
                  expenses and payments in one place.
                </p>
              </div>
            </section>

            {/* STATISTICS */}
            <section className="dashboard-cards">

              {statistics.map((stat) => {
                const Icon = stat.icon;

                return (
                  <button
                    type="button"
                    className="dashboard-card"
                    key={stat.title}
                    onClick={() => navigateTo(stat.page)}
                    title={`Open ${stat.page}`}
                  >
                    <div className="stat-card-top">
                      <h3>{stat.title}</h3>

                      <span className="stat-card-icon">
                        <Icon size={20} />
                      </span>
                    </div>

                    <h1>
                      {stat.loading ? (
                        "..."
                      ) : (
                        <AnimatedNumber
                          value={stat.value}
                          currency={stat.currency}
                        />
                      )}
                    </h1>

                    <p>{stat.description}</p>

                    <span className="stat-card-link">
                      View details <ArrowRight size={14} />
                    </span>
                  </button>
                );
              })}

            </section>

            {/* BUDGET OVERVIEW */}
            <section className="content-section budget-overview">

              <div className="requests-section-heading">
                <div>
                  <span className="section-eyebrow">FINANCIAL OVERVIEW</span>
                  <h2>Project Budget Overview</h2>
                  <p>Review your combined project budget and expenses.</p>
                </div>

                <button
                  className="view-details-btn"
                  onClick={() => navigateTo("Expenses & Budgets")}
                >
                  View Expenses
                </button>
              </div>

              <div className="budget-summary">

                <div>
                  <span>Total Project Budget</span>
                  <strong>
                    ₹{totalProjectBudget.toLocaleString("en-IN")}
                  </strong>
                </div>

                <div>
                  <span>Total Expenses</span>
                  <strong>
                    ₹{totalExpenses.toLocaleString("en-IN")}
                  </strong>
                </div>

                <div>
                  <span>Remaining Budget</span>
                  <strong>
                    ₹{remainingBudget.toLocaleString("en-IN")}
                  </strong>
                </div>

              </div>

              <div className="budget-progress-track">
                <div
                  className="budget-progress-fill"
                  style={{
                    width: `${
                      totalProjectBudget > 0
                        ? Math.min(
                            (totalExpenses / totalProjectBudget) * 100,
                            100
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>

              <p className="budget-progress-caption">
                {totalProjectBudget > 0
                  ? `${Math.round(
                      (totalExpenses / totalProjectBudget) * 100
                    )}% of the total budget has been used.`
                  : "Add project budgets and expenses to see your budget progress."}
              </p>

            </section>

            {/* QUICK ACTIONS */}
            <section className="quick-actions-section">

              <div className="quick-actions-heading">
                <div>
                  <span className="section-eyebrow">
                    WORKSPACE SHORTCUTS
                  </span>

                  <h2>Quick Actions</h2>

                  <p>
                    Jump directly to the work you want to manage.
                  </p>
                </div>
              </div>

              <div className="quick-actions-grid">

                <button
                  className="quick-action-card"
                  onClick={() => navigateTo("Construction Requests")}
                >
                  <span className="quick-action-icon">
                    <ClipboardList size={21} />
                  </span>

                  <span>
                    <strong>Review Requests</strong>
                    <small>View buyer requirements</small>
                  </span>

                  <ArrowRight
                    size={18}
                    className="quick-action-arrow"
                  />
                </button>

                <button
                  className="quick-action-card"
                  onClick={() => navigateTo("Quotations")}
                >
                  <span className="quick-action-icon">
                    <FileText size={21} />
                  </span>

                  <span>
                    <strong>Manage Quotations</strong>
                    <small>Create and track quotes</small>
                  </span>

                  <ArrowRight
                    size={18}
                    className="quick-action-arrow"
                  />
                </button>

                <button
                  className="quick-action-card"
                  onClick={() => navigateTo("My Projects")}
                >
                  <span className="quick-action-icon">
                    <Building2 size={21} />
                  </span>

                  <span>
                    <strong>Open Projects</strong>
                    <small>View construction projects</small>
                  </span>

                  <ArrowRight
                    size={18}
                    className="quick-action-arrow"
                  />
                </button>

                <button
                  className="quick-action-card"
                  onClick={() => navigateTo("Progress Tracking")}
                >
                  <span className="quick-action-icon">
                    <TrendingUp size={21} />
                  </span>

                  <span>
                    <strong>Update Progress</strong>
                    <small>Track site activities</small>
                  </span>

                  <ArrowRight
                    size={18}
                    className="quick-action-arrow"
                  />
                </button>

              </div>

            </section>

            {/* RECENT REQUESTS */}
            {requestTable}

          </>
        );
    }
  };  // ======================================
  // MAIN RETURN
  // ======================================

  return (
    <div
      className={`dashboard-container ${
        sidebarCollapsed ? "sidebar-collapsed" : ""
      }`}
    >

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <h2>{sidebarCollapsed ? "BS" : "BuildSense"}</h2>

          {!sidebarCollapsed && (
            <p>Build Smarter. Invest Better.</p>
          )}
        </div>

        <div className="company-profile">

          <div className="profile-icon">
            {companyProfile?.company_name
              ? companyProfile.company_name
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((word) => word[0].toUpperCase())
                  .join("")
              : "MC"}
          </div>

          {!sidebarCollapsed && (
            <div>
              <h3>
                {companyProfile?.company_name || "Mauli"}
              </h3>

              <p>Construction Company</p>
            </div>
          )}

        </div>

        <nav className="sidebar-menu">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                type="button"
                title={sidebarCollapsed ? item.name : ""}
                className={
                  activePage === item.name
                    ? "menu-item active"
                    : "menu-item"
                }
                onClick={() => navigateTo(item.name)}
              >
                <Icon size={19} strokeWidth={1.8} />

                {!sidebarCollapsed && (
                  <span>{item.name}</span>
                )}

                {item.name === "Notifications" && (
                  <span className="notification-dot" />
                )}

              </button>
            );
          })}

        </nav>

        <div className="sidebar-footer">
          {!sidebarCollapsed && (
            <p>BuildSense © 2026</p>
          )}
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* HEADER */}
        <header className="top-header">

          <div className="header-left">

            <button
              type="button"
              className="sidebar-toggle"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              title={
                sidebarCollapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
            >
              {sidebarCollapsed ? (
                <Menu size={21} />
              ) : (
                <Menu size={21} />
              )}
            </button>

            <div>
              <h2>{activePage}</h2>
              <p>Welcome back to BuildSense!</p>
            </div>

          </div>

          <div className="header-right">

            <span
              className={`api-status ${
                apiStatus === "Connected"
                  ? "api-connected"
                  : "api-disconnected"
              }`}
            >
              ● API {apiStatus}
            </span>

            <button
              type="button"
              className={`header-refresh-btn ${
                refreshing ? "is-refreshing" : ""
              }`}
              onClick={refreshDashboard}
              disabled={refreshing}
              title="Refresh dashboard"
            >
              <RefreshCw size={18} />
            </button>

            <button
              type="button"
              className="header-notification-btn"
              onClick={() => navigateTo("Notifications")}
              title="Open notifications"
            >
              <Bell size={19} />
              <span className="notification-dot" />
            </button>

            <div className="header-avatar">
              {companyProfile?.company_name
                ? companyProfile.company_name.charAt(0).toUpperCase()
                : "M"}
            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}
        <div className="page-content" key={activePage}>
          {renderPage()}
        </div>

      </main>

      {/* REQUEST DETAILS MODAL */}
      {selectedRequest && (

        <div
          className="modal-overlay"
          onClick={() => setSelectedRequest(null)}
        >

          <div
            className="request-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <h2>Construction Request Details</h2>

              <button
                className="modal-close"
                onClick={() => setSelectedRequest(null)}
                aria-label="Close request details"
              >
                <X size={21} />
              </button>

            </div>

            <div className="modal-body">

              <p>
                <strong>Buyer Name:</strong>{" "}
                {selectedRequest.buyer_name || "—"}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {selectedRequest.buyer_email || "—"}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {selectedRequest.buyer_phone || "—"}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {selectedRequest.construction_location || "—"}
              </p>

              <p>
                <strong>Property Type:</strong>{" "}
                {selectedRequest.property_type || "—"}
              </p>

              <p>
                <strong>Plot Area:</strong>{" "}
                {selectedRequest.plot_area || "—"} sq. ft.
              </p>

              <p>
                <strong>Construction Area:</strong>{" "}
                {selectedRequest.construction_area || "—"} sq. ft.
              </p>

              <p>
                <strong>Estimated Budget:</strong>{" "}
                ₹{Number(
                  selectedRequest.estimated_budget || 0
                ).toLocaleString("en-IN")}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span
                  className={`status-badge status-${selectedRequest.status}`}
                >
                  {selectedRequest.status}
                </span>
              </p>

              <div className="status-update-section">

                <label>Update Request Status</label>

                <select
                  value={selectedRequest.status}
                  disabled={updatingRequest}
                  onChange={(e) =>
                    handleStatusUpdate(
                      selectedRequest.id,
                      e.target.value
                    )
                  }
                >
                  <option value="pending">Pending</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                  <option value="completed">Completed</option>
                </select>

                {updatingRequest && (
                  <small>Updating request status...</small>
                )}

              </div>

              <div className="requirements-box">

                <strong>Construction Requirements</strong>

                <p>
                  {selectedRequest.construction_requirements ||
                    "No additional requirements provided."}
                </p>

              </div>

            </div>

            <div className="modal-footer">

              <button
                className="modal-close-btn"
                onClick={() => setSelectedRequest(null)}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

      {/* TOAST NOTIFICATION */}
      {toast.visible && (

        <div className={`toast-message toast-${toast.type}`}>

          <span className="toast-icon">
            {toast.type === "success" ? (
              <CheckCircle2 size={21} />
            ) : (
              <AlertCircle size={21} />
            )}
          </span>

          <span>{toast.message}</span>

          <button
            type="button"
            onClick={() =>
              setToast((previous) => ({
                ...previous,
                visible: false,
              }))
            }
            aria-label="Close notification"
          >
            <X size={17} />
          </button>

        </div>

      )}

    </div>
  );
}

export default App;