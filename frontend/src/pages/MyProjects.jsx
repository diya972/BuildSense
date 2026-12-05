
import { useEffect, useState } from "react";

import {
  getProjects,
  getConstructionRequests,
  createProject,
} from "../services/constructionService";

import {
  Building2,
  RefreshCw,
  Eye,
  FolderOpen,
} from "lucide-react";

function MyProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);

  // Construction Request States
  const [requests, setRequests] = useState([]);
  const [requestLoading, setRequestLoading] = useState(true);

  // Create Project Form States
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    request_id: "",
    project_name: "",
    project_budget: "",
    start_date: "",
    expected_completion_date: "",
    description: "",
  });

  const [errorMessage, setErrorMessage] = useState("");

  // Load Projects
  const loadProjects = async () => {
    try {
      setLoading(true);

      const data = await getProjects();

      setProjects(data.projects || []);
    } catch (error) {
      console.error("Unable to load projects:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load Accepted Construction Requests
const loadRequests = async () => {
  try {
    setRequestLoading(true);

    const data = await getConstructionRequests();

    const acceptedRequests = Array.isArray(data.requests)
      ? data.requests.filter(
          (request) => request.status === "accepted"
        )
      : [];

    setRequests(acceptedRequests);

  } catch (error) {
    console.error("Error loading construction requests:", error);
    setRequests([]);
  } finally {
    setRequestLoading(false);
  }
};

  // Load data when page opens
  useEffect(() => {
    loadProjects();
    loadRequests();
  }, []);

  // Create and Save Project
  const handleCreateProject = async (e) => {
    e.preventDefault();

    setErrorMessage("");

    if (
      !formData.request_id ||
      !formData.project_name.trim() ||
      !formData.project_budget ||
      !formData.start_date ||
      !formData.expected_completion_date
    ) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }

    if (Number(formData.project_budget) <= 0) {
      setErrorMessage("Project budget must be greater than zero.");
      return;
    }

    if (
      formData.expected_completion_date < formData.start_date
    ) {
      setErrorMessage(
        "Expected completion date cannot be before the start date."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await createProject({
        ...formData,
        project_name: formData.project_name.trim(),
        project_budget: Number(formData.project_budget),
      });

      if (response.status === "success") {
        setShowForm(false);

        setFormData({
          request_id: "",
          project_name: "",
          project_budget: "",
          start_date: "",
          expected_completion_date: "",
          description: "",
        });

        await loadProjects();
        await loadRequests();

        alert("Project created successfully!");
      }
    } catch (error) {
      console.error("Error creating project:", error);

      setErrorMessage(
        error.response?.data?.message ||
        "Unable to create project. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Format Amount
  const formatAmount = (amount) =>
    Number(amount).toLocaleString("en-IN");

  // Get Status Count
  const getStatusCount = (status) =>
    projects.filter((project) => project.status === status).length;

  return (
    <div className="quotation-page">

      {/* Page Header */}
      <div className="quotation-page-header">

        <div>
          <h1>My Projects</h1>
          <p>
            Manage and monitor your construction projects.
          </p>
        </div>

        <div style={{ display: "flex", gap: "12px" }}>

          <button
            className="refresh-quotation-btn"
            onClick={() => {
              loadProjects();
              loadRequests();
            }}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="create-quotation-btn"
            onClick={() => {
              setErrorMessage("");
              setShowForm(true);
            }}
          >
            + Create Project
          </button>

        </div>
      </div>

      {/* Summary Cards */}
      <div className="quotation-summary">

        <div className="quotation-summary-card">
          <Building2 size={22} />
          <h3>Total Projects</h3>
          <h2>{loading ? "..." : projects.length}</h2>
        </div>

        <div className="quotation-summary-card">
          <FolderOpen size={22} />
          <h3>Planning</h3>
          <h2>{getStatusCount("planning")}</h2>
        </div>

        <div className="quotation-summary-card">
          <Building2 size={22} />
          <h3>In Progress</h3>
          <h2>{getStatusCount("in_progress")}</h2>
        </div>

        <div className="quotation-summary-card">
          <Building2 size={22} />
          <h3>Completed</h3>
          <h2>{getStatusCount("completed")}</h2>
        </div>

      </div>

      {/* Create Project Modal */}
      {showForm && (

        <div className="modal-overlay">

          <div className="request-modal">

            <div className="modal-header">
              <h2>Create New Project</h2>

              <button
                type="button"
                className="modal-close"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateProject}>

              <div className="modal-body">

                {errorMessage && (
                  <p style={{ color: "red" }}>
                    {errorMessage}
                  </p>
                )}

                {requestLoading ? (
                  <p>Loading accepted construction requests...</p>
                ) : requests.length === 0 ? (

                  <p>
                    No accepted construction requests are available.
                    Accept a construction request first.
                  </p>

                ) : (

                  <>

                    {/* Construction Request */}
                    <label>Construction Request</label>

                    <select
                      value={formData.request_id}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          request_id: e.target.value,
                        })
                      }
                    >
                      <option value="">
                        Select Construction Request
                      </option>

                      {requests.map((request) => (
                        <option
                          key={request.id}
                          value={request.id}
                        >
                          {request.buyer_name} - {request.property_type}
                        </option>
                      ))}

                    </select>

                    {/* Project Name */}
                    <label>Project Name</label>

                    <input
                      type="text"
                      placeholder="Enter project name"
                      value={formData.project_name}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          project_name: e.target.value,
                        })
                      }
                    />

                    {/* Project Budget */}
                    <label>Project Budget (₹)</label>

                    <input
                      type="number"
                      placeholder="Enter project budget"
                      min="1"
                      value={formData.project_budget}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          project_budget: e.target.value,
                        })
                      }
                    />

                    {/* Project Start Date */}
                    <label>Project Start Date</label>

                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          start_date: e.target.value,
                        })
                      }
                    />

                    {/* Expected Completion Date */}
                    <label>Expected Completion Date</label>

                    <input
                      type="date"
                      min={formData.start_date || undefined}
                      value={formData.expected_completion_date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          expected_completion_date: e.target.value,
                        })
                      }
                    />

                    {/* Project Description */}
                    <label>Project Description</label>

                    <textarea
                      rows="4"
                      placeholder="Describe construction work, materials, and project requirements."
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                    />

                  </>

                )}

              </div>

              {/* Form Buttons */}
              <div className="modal-footer">

                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => {
                    setShowForm(false);
                    setErrorMessage("");
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="create-quotation-btn"
                  disabled={
                    saving ||
                    requestLoading ||
                    requests.length === 0
                  }
                >
                  {saving ? "Saving..." : "Save Project"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* Projects Table */}
      <div className="quotation-table-section">

        <div className="quotation-table-header">
          <h2>All Construction Projects</h2>
        </div>

        {loading ? (
          <p>Loading projects...</p>
        ) : projects.length === 0 ? (

          <div className="quotation-empty">
            <FolderOpen size={42} />
            <h3>No Projects Found</h3>
            <p>
              Projects will appear here after creating them
              from accepted construction requests.
            </p>
          </div>

        ) : (

          <div className="table-wrapper">

            <table className="requests-table">

              <thead>
                <tr>
                  <th>Project ID</th>
                  <th>Project Name</th>
                  <th>Buyer Name</th>
                  <th>Property Type</th>
                  <th>Location</th>
                  <th>Project Budget</th>
                  <th>Start Date</th>
                  <th>Expected Completion</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {projects.map((item) => (
                  <tr key={item.id}>

                    <td>PR-{item.id}</td>

                    <td>{item.project_name}</td>

                    <td>{item.buyer_name}</td>

                    <td>{item.property_type}</td>

                    <td>{item.location}</td>

                    <td>
                      ₹{formatAmount(item.project_budget)}
                    </td>

                    <td>{item.start_date}</td>

                    <td>{item.expected_completion_date}</td>

                    <td>
                      <span
                        className={`status-badge status-${item.status}`}
                      >
                        {item.status.replace("_", " ")
                          .replace(/\b\w/g, (char) => char.toUpperCase())}
                      </span>
                    </td>

                    <td>
                      <button
                        className="view-details-btn"
                        onClick={() => setSelectedProject(item)}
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

      {/* Project Details Modal */}
      {selectedProject && (

        <div className="modal-overlay">

          <div className="request-modal">

            <div className="modal-header">
              <h2>Project Details</h2>

              <button
                className="modal-close"
                onClick={() => setSelectedProject(null)}
              >
                ×
              </button>
            </div>

            <div className="modal-body">

              <p>
                <strong>Project ID:</strong> PR-{selectedProject.id}
              </p>

              <p>
                <strong>Project Name:</strong>{" "}
                {selectedProject.project_name}
              </p>

              <p>
                <strong>Buyer Name:</strong>{" "}
                {selectedProject.buyer_name}
              </p>

              <p>
                <strong>Buyer Email:</strong>{" "}
                {selectedProject.buyer_email}
              </p>

              <p>
                <strong>Buyer Phone:</strong>{" "}
                {selectedProject.buyer_phone}
              </p>

              <p>
                <strong>Property Type:</strong>{" "}
                {selectedProject.property_type}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {selectedProject.location}
              </p>

              <p>
                <strong>Project Budget:</strong>{" "}
                ₹{formatAmount(selectedProject.project_budget)}
              </p>

              <p>
                <strong>Start Date:</strong>{" "}
                {selectedProject.start_date}
              </p>

              <p>
                <strong>Expected Completion:</strong>{" "}
                {selectedProject.expected_completion_date}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {selectedProject.status}
              </p>

              <div className="requirements-box">
                <strong>Project Description</strong>

                <p>
                  {selectedProject.description ||
                    "No description provided."}
                </p>
              </div>

            </div>

            <div className="modal-footer">

              <button
                className="modal-close-btn"
                onClick={() => setSelectedProject(null)}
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

export default MyProjects;
