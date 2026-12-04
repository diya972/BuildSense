import React, { useEffect, useState } from 'react';
import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
} from 'react-router-dom';

import './App.css';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import Register from './pages/Register';
import Properties from './pages/Properties';
import PropertyDetails from './pages/PropertyDetails';

// Buyer Dashboard Pages
import BuyerDashboard from './pages/BuyerDashboard';
import MySiteVisits from './pages/MySiteVisits';
import MyInquiries from './pages/MyInquiries';
import HomeLoanCalculator from './pages/HomeLoanCalculator';
import PropertyInvestment from './pages/PropertyInvestment';

// Construction Company Pages
import ConstructionBudget from './pages/ConstructionBudget';
import ProjectExpenses from './pages/ProjectExpenses';
import ProjectProgress from './pages/ProjectProgress';

import API from './services/api';
import './ConstructionDashboard.css';

// Protect Dashboard Routes
function ProtectedDashboard({ role, children }) {
  const user = JSON.parse(
    localStorage.getItem('user') || 'null'
  );

  if (!user || user.role !== role) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Construction Company Dashboard
function ConstructionDashboard() {
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [progressRecords, setProgressRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProgress, setEditingProgress] = useState(null);
  const [savingProgress, setSavingProgress] = useState(false);
  const [error, setError] = useState('');

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    });

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');

    try {
      const [
        budgetResponse,
        expenseResponse,
        progressResponse,
      ] = await Promise.all([
        API.get('finance/budget/'),
        API.get('finance/expenses/history/'),
        API.get('finance/progress/'),
      ]);

      const budgetData = Array.isArray(budgetResponse.data)
        ? budgetResponse.data
        : budgetResponse.data.results || [];

      const expenseData = Array.isArray(expenseResponse.data)
        ? expenseResponse.data
        : expenseResponse.data.results || [];

      const progressData = Array.isArray(progressResponse.data)
        ? progressResponse.data
        : progressResponse.data.results || [];

      setBudgets(budgetData);
      setExpenses(expenseData);
      setProgressRecords(progressData);

    } catch (err) {
      console.error('Dashboard loading error:', err);

      setError(
        err.response?.data?.detail ||
        'Unable to load dashboard information.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Save edited project progress
  const saveProjectProgress = async (progressId, updatedData) => {
    try {
      setSavingProgress(true);
      setError('');

      await API.patch(
        `finance/progress/${progressId}/`,
        updatedData
      );

      setEditingProgress(null);
      await fetchDashboardData();

    } catch (err) {
      console.error('Error updating project progress:', err);

      setError(
        err.response?.data?.detail ||
        'Unable to update project progress.'
      );
    } finally {
      setSavingProgress(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Budget calculations
  const totalBudget = budgets.reduce(
    (sum, item) => sum + Number(item.total_budget || 0),
    0
  );

  const totalSpending = budgets.reduce(
    (sum, item) => sum + Number(item.actual_spending || 0),
    0
  );

  const remainingBudget = budgets.reduce(
    (sum, item) => sum + Number(item.remaining_budget || 0),
    0
  );

  // Recent expenses
  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  // Find project name
  const getProjectName = (budgetId) => {
    const project = budgets.find(
      (item) => Number(item.id) === Number(budgetId)
    );

    return project?.project_name || `Project #${budgetId}`;
  };

  // Find progress record for a project
  const getProjectProgress = (budgetId) => {
    return progressRecords.find(
      (record) => Number(record.budget) === Number(budgetId)
    );
  };

  return (
    <div className="construction-dashboard">

      {/* Dashboard Heading */}
      <div className="construction-dashboard-heading">
        <div>
          <span className="construction-dashboard-eyebrow">
            BUILDSENSE CONSTRUCTION
          </span>

          <h1>Construction Company Dashboard</h1>

          <p>
            Monitor your construction projects, budgets and expenses.
          </p>
        </div>

        <button
          className="construction-dashboard-refresh"
          onClick={fetchDashboardData}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {error && (
        <div className="construction-dashboard-error">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="construction-dashboard-stats">

        <div className="construction-dashboard-stat">
          <div className="construction-stat-icon">🏗️</div>
          <span>Total Projects</span>
          <h2>{loading ? '...' : budgets.length}</h2>
          <small>Registered construction projects</small>
        </div>

        <div className="construction-dashboard-stat">
          <div className="construction-stat-icon">💰</div>
          <span>Total Budget</span>
          <h2>{loading ? '...' : formatCurrency(totalBudget)}</h2>
          <small>Total allocated project funds</small>
        </div>

        <div className="construction-dashboard-stat">
          <div className="construction-stat-icon">📉</div>
          <span>Actual Spending</span>
          <h2>{loading ? '...' : formatCurrency(totalSpending)}</h2>
          <small>Total recorded project expenses</small>
        </div>

        <div className="construction-dashboard-stat">
          <div className="construction-stat-icon">💳</div>
          <span>Remaining Budget</span>
          <h2>{loading ? '...' : formatCurrency(remainingBudget)}</h2>
          <small>Available project budget</small>
        </div>

      </div>

      {/* Quick Actions */}
      <section className="construction-dashboard-section">

        <div className="construction-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Manage your construction activities.</p>
          </div>
        </div>

        <div className="construction-quick-actions">

          <Link
            to="/construction-budget"
            className="construction-action-card"
          >
            <span>💰</span>
            <div>
              <h3>Construction Budget</h3>
              <p>Create and monitor project budgets.</p>
            </div>
            <strong>→</strong>
          </Link>

          <Link
            to="/project-expenses"
            className="construction-action-card"
          >
            <span>📊</span>
            <div>
              <h3>Project Expenses</h3>
              <p>Record and track construction spending.</p>
            </div>
            <strong>→</strong>
          </Link>

          <Link
            to="/project-progress"
            className="construction-action-card"
          >
            <span>📈</span>
            <div>
              <h3>Project Progress</h3>
              <p>Track project stages and completion percentage.</p>
            </div>
            <strong>→</strong>
          </Link>

        </div>
      </section>
            {/* Project Overview */}
      <section className="construction-dashboard-section">

        <div className="construction-section-heading">
          <div>
            <h2>My Construction Projects</h2>
            <p>Overview of your saved projects, budgets and progress.</p>
          </div>

          <Link to="/construction-budget">
            View All Projects →
          </Link>
        </div>

        {loading ? (

          <p>Loading projects...</p>

        ) : budgets.length === 0 ? (

          <div className="construction-dashboard-empty">
            <span>🏗️</span>
            <h3>No Projects Yet</h3>
            <p>Create your first construction project budget.</p>

            <Link to="/construction-budget">
              Create Project →
            </Link>
          </div>

        ) : (

          <div className="construction-dashboard-projects">

            {budgets.slice(0, 4).map((budget) => {
              const total = Number(budget.total_budget || 0);
              const spent = Number(budget.actual_spending || 0);
              const remaining = Number(budget.remaining_budget || 0);

              // Budget utilization
              const percentage = total > 0
                ? (spent / total) * 100
                : 0;

              const progressWidth = Math.min(
                Math.max(percentage, 0),
                100
              );

              const status = percentage > 100
                ? 'Over Budget'
                : percentage >= 80
                  ? 'Near Limit'
                  : 'On Track';

              const statusClass = percentage > 100
                ? 'over-budget'
                : percentage >= 80
                  ? 'near-limit'
                  : 'on-track';

              // Actual construction progress
              const projectProgress = getProjectProgress(budget.id);

              const completion = Number(
                projectProgress?.completion_percentage || 0
              );

              const isEditing =
                editingProgress &&
                Number(editingProgress.budget) === Number(budget.id);

              return (
                <div
                  className="construction-dashboard-project"
                  key={budget.id}
                >

                  <div className="construction-dashboard-project-title">
                    <h3>{budget.project_name}</h3>

                    <span className={`dashboard-project-status ${statusClass}`}>
                      {status}
                    </span>
                  </div>

                  <div className="construction-dashboard-project-row">
                    <span>Total Budget</span>
                    <strong>{formatCurrency(total)}</strong>
                  </div>

                  <div className="construction-dashboard-project-row">
                    <span>Actual Spending</span>
                    <strong>{formatCurrency(spent)}</strong>
                  </div>

                  <div className="construction-dashboard-project-row">
                    <span>Remaining Budget</span>
                    <strong>{formatCurrency(remaining)}</strong>
                  </div>

                  {/* Budget Utilization */}
                  <div className="construction-dashboard-progress-heading">
                    <span>Budget Utilization</span>
                    <strong>{percentage.toFixed(1)}%</strong>
                  </div>

                  <div className="construction-dashboard-progress">
                    <div
                      className={`construction-dashboard-progress-fill ${statusClass}`}
                      style={{ width: `${progressWidth}%` }}
                    />
                  </div>

                  {/* Construction Progress */}
                  <div
                    style={{
                      marginTop: '22px',
                      paddingTop: '18px',
                      borderTop: '1px solid #e8e3d8',
                    }}
                  >

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        marginBottom: '10px',
                      }}
                    >
                      <strong>Construction Progress</strong>

                      {projectProgress ? (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProgress(
                              isEditing ? null : { ...projectProgress }
                            )
                          }
                          style={{
                            background: '#183D32',
                            color: '#F7F5EF',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                          }}
                        >
                          {isEditing ? 'Cancel' : 'Edit'}
                        </button>
                      ) : (
                        <Link
                          to="/project-progress"
                          style={{
                            color: '#a77b2d',
                            fontWeight: '600',
                            textDecoration: 'none',
                            fontSize: '12px',
                          }}
                        >
                          Add Progress →
                        </Link>
                      )}
                    </div>

                    <strong style={{ color: '#183D32' }}>
                      {projectProgress
                        ? `${completion}%`
                        : 'Not Updated'}
                    </strong>

                    {/* Construction progress bar */}
                    <div
                      style={{
                        height: '9px',
                        background: '#e6e9e3',
                        borderRadius: '20px',
                        overflow: 'hidden',
                        marginTop: '8px',
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(Math.max(completion, 0), 100)}%`,
                          height: '100%',
                          background: '#b58b3b',
                          borderRadius: '20px',
                          transition: 'width 0.4s ease',
                        }}
                      />
                    </div>

                    {/* Progress details */}
                    {!isEditing && (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '8px',
                          marginTop: '12px',
                          fontSize: '13px',
                          color: '#65746e',
                        }}
                      >
                        <span>
                          Stage: {projectProgress?.stage || 'Not Started'}
                        </span>

                        <span>
                          Status: {projectProgress?.status || 'Not Updated'}
                        </span>
                      </div>
                    )}

                    {/* Inline Edit Form */}
                    {isEditing && (
                      <form
                        onSubmit={(event) => {
                          event.preventDefault();

                          saveProjectProgress(
                            editingProgress.id,
                            {
                              stage: editingProgress.stage,
                              status: editingProgress.status,
                              completion_percentage:
                                Number(editingProgress.completion_percentage),
                              start_date: editingProgress.start_date || null,
                              expected_completion_date:
                                editingProgress.expected_completion_date || null,
                              notes: editingProgress.notes || '',
                            }
                          );
                        }}
                        style={{
                          marginTop: '16px',
                          padding: '16px',
                          background: '#f7f5ef',
                          borderRadius: '10px',
                          display: 'grid',
                          gap: '12px',
                        }}
                      >

                        <label style={{ display: 'grid', gap: '5px' }}>
                          <span>Stage</span>
                          <input
                            type="text"
                            value={editingProgress.stage || ''}
                            onChange={(event) =>
                              setEditingProgress((previous) => ({
                                ...previous,
                                stage: event.target.value,
                              }))
                            }
                            required
                          />
                        </label>

                        <label style={{ display: 'grid', gap: '5px' }}>
                          <span>Status</span>
                          <select
                            value={editingProgress.status || ''}
                            onChange={(event) =>
                              setEditingProgress((previous) => ({
                                ...previous,
                                status: event.target.value,
                              }))
                            }
                            required
                          >
                            <option value="">Select Status</option>
                            <option value="Not Started">Not Started</option>
                            <option value="In Progress">In Progress</option>
                            <option value="On Hold">On Hold</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </label>

                        <label style={{ display: 'grid', gap: '5px' }}>
                          <span>Completion Percentage (%)</span>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={editingProgress.completion_percentage ?? 0}
                            onChange={(event) =>
                              setEditingProgress((previous) => ({
                                ...previous,
                                completion_percentage: event.target.value,
                              }))
                            }
                            required
                          />
                        </label>

                        <label style={{ display: 'grid', gap: '5px' }}>
                          <span>Start Date</span>
                          <input
                            type="date"
                            value={editingProgress.start_date || ''}
                            onChange={(event) =>
                              setEditingProgress((previous) => ({
                                ...previous,
                                start_date: event.target.value,
                              }))
                            }
                          />
                        </label>

                        <label style={{ display: 'grid', gap: '5px' }}>
                          <span>Expected Completion Date</span>
                          <input
                            type="date"
                            value={editingProgress.expected_completion_date || ''}
                            onChange={(event) =>
                              setEditingProgress((previous) => ({
                                ...previous,
                                expected_completion_date: event.target.value,
                              }))
                            }
                          />
                        </label>

                        <label style={{ display: 'grid', gap: '5px' }}>
                          <span>Notes</span>
                          <textarea
                            rows="3"
                            value={editingProgress.notes || ''}
                            onChange={(event) =>
                              setEditingProgress((previous) => ({
                                ...previous,
                                notes: event.target.value,
                              }))
                            }
                          />
                        </label>

                        <div
                          style={{
                            display: 'flex',
                            gap: '10px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <button
                            type="submit"
                            disabled={savingProgress}
                            style={{
                              background: '#183D32',
                              color: '#F7F5EF',
                              border: 'none',
                              padding: '9px 16px',
                              borderRadius: '6px',
                              cursor: savingProgress ? 'not-allowed' : 'pointer',
                            }}
                          >
                            {savingProgress ? 'Saving...' : 'Save Changes'}
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditingProgress(null)}
                            disabled={savingProgress}
                            style={{
                              background: '#e6e9e3',
                              color: '#183D32',
                              border: 'none',
                              padding: '9px 16px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                            }}
                          >
                            Cancel
                          </button>
                        </div>

                      </form>
                    )}

                    <Link
                      to="/project-progress"
                      style={{
                        display: 'inline-block',
                        marginTop: '15px',
                        color: '#a77b2d',
                        fontWeight: '600',
                        textDecoration: 'none',
                      }}
                    >
                      Update Project Progress →
                    </Link>

                  </div>
                </div>
              );
            })}

          </div>
        )}

      </section>
            {/* Recent Expenses */}
      <section className="construction-dashboard-section">

        <div className="construction-section-heading">
          <div>
            <h2>Recent Project Expenses</h2>
            <p>Latest expenses recorded by your company.</p>
          </div>

          <Link to="/project-expenses">
            View All Expenses →
          </Link>
        </div>

        {loading ? (

          <p>Loading expenses...</p>

        ) : recentExpenses.length === 0 ? (

          <div className="construction-dashboard-empty">
            <span>📋</span>
            <h3>No Expenses Recorded</h3>
            <p>Your recent project expenses will appear here.</p>

            <Link to="/project-expenses">
              Add Expense →
            </Link>
          </div>

        ) : (

          <div className="construction-dashboard-table-wrapper">

            <table className="construction-dashboard-table">

              <thead>
                <tr>
                  <th>Date</th>
                  <th>Project</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {recentExpenses.map((expense) => (
                  <tr key={expense.id}>
                    <td>{expense.date}</td>
                    <td>{getProjectName(expense.budget)}</td>

                    <td>
                      <span className="dashboard-expense-category">
                        {expense.category}
                      </span>
                    </td>

                    <td>{expense.description}</td>

                    <td className="dashboard-expense-amount">
                      {formatCurrency(expense.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </section>

    </div>
  );
}

// Main App
function App() {
  const navigate = useNavigate();

  // Get logged-in user
  const user = JSON.parse(
    localStorage.getItem('user') || 'null'
  );

  // Logout Function
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');

    alert('You have been logged out successfully.');

    navigate('/', { replace: true });
  };

  return (
    <div className="app">

      {/* Navigation Bar */}
      <nav className="navbar">

        <Link to="/" className="logo">
          Build<span>Sense</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <a href="/#features">Features</a>
          <a href="/#services">Services</a>
        </div>

        <div className="nav-buttons">

          {user ? (
            <>
              <Link
                to={`/${user.role}-dashboard`}
                className="login-btn"
              >
                Dashboard
              </Link>

              <button
                type="button"
                className="signup-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-btn">
                Login
              </Link>

              <Link to="/register" className="signup-btn">
                Get Started
              </Link>
            </>
          )}

        </div>
      </nav>

      {/* Page Routing */}
      <Routes>

        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/property/:id" element={<PropertyDetails />} />

        {/* Buyer Dashboard */}
        <Route
          path="/buyer-dashboard"
          element={
            <ProtectedDashboard role="buyer">
              <BuyerDashboard />
            </ProtectedDashboard>
          }
        />

        {/* Buyer Site Visits */}
        <Route
          path="/my-site-visits"
          element={
            <ProtectedDashboard role="buyer">
              <MySiteVisits />
            </ProtectedDashboard>
          }
        />

        {/* Buyer Inquiries */}
        <Route
          path="/my-inquiries"
          element={
            <ProtectedDashboard role="buyer">
              <MyInquiries />
            </ProtectedDashboard>
          }
        />

        {/* Buyer Home Loan Calculator */}
        <Route
          path="/home-loan-calculator"
          element={
            <ProtectedDashboard role="buyer">
              <HomeLoanCalculator />
            </ProtectedDashboard>
          }
        />

        {/* Buyer Property Investment */}
        <Route
          path="/property-investment"
          element={
            <ProtectedDashboard role="buyer">
              <PropertyInvestment />
            </ProtectedDashboard>
          }
        />

        {/* Broker Dashboard */}
        <Route
          path="/broker-dashboard"
          element={
            <ProtectedDashboard role="broker">
              <div className="auth-container">
                <div className="auth-card">
                  <h1>Broker Dashboard</h1>
                  <p>Broker dashboard is coming soon.</p>
                </div>
              </div>
            </ProtectedDashboard>
          }
        />

        {/* Construction Dashboard */}
        <Route
          path="/construction-dashboard"
          element={
            <ProtectedDashboard role="construction">
              <ConstructionDashboard />
            </ProtectedDashboard>
          }
        />

        {/* Construction Budget Management */}
        <Route
          path="/construction-budget"
          element={
            <ProtectedDashboard role="construction">
              <ConstructionBudget />
            </ProtectedDashboard>
          }
        />

        {/* Project Expense Management */}
        <Route
          path="/project-expenses"
          element={
            <ProtectedDashboard role="construction">
              <ProjectExpenses />
            </ProtectedDashboard>
          }
        />

        {/* Project Progress Management */}
        <Route
          path="/project-progress"
          element={
            <ProtectedDashboard role="construction">
              <ProjectProgress />
            </ProtectedDashboard>
          }
        />

        {/* 404 Page */}
        <Route
          path="*"
          element={
            <div className="not-found">
              <h2>404 - Page Not Found</h2>
              <Link to="/">Back to Home</Link>
            </div>
          }
        />

      </Routes>

      {/* Footer */}
      <footer>
        <h2>BuildSense</h2>
        <p>Build Smarter. Invest Better.</p>
        <p>© 2026 BuildSense. All Rights Reserved.</p>
      </footer>

    </div>
  );
}

export default App;