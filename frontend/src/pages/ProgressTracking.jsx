import React, { useEffect, useState } from "react";

import {
  getProjects,
  getConstructionProgress,
  updateConstructionProgress,
} from "../services/constructionService";

import {
  RefreshCw,
  HardHat,
  CalendarDays,
  Save,
  CheckCircle,
  Clock,
  AlertCircle,
  Layers,
  TrendingUp,
} from "lucide-react";

const constructionStages = [
  { value: "foundation", label: "Foundation" },
  { value: "structure", label: "Structure" },
  { value: "brickwork", label: "Brickwork" },
  { value: "roofing", label: "Roofing" },
  { value: "finishing", label: "Finishing" },
];

const emptyStage = {
  status: "pending",
  progress_percentage: 0,
  start_date: "",
  completion_date: "",
  notes: "",
};

function ProgressTracking() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(false);
  const [savingStage, setSavingStage] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ======================================
  // LOAD PROJECTS
  // ======================================

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      loadProgress(selectedProject);
    } else {
      setProgress({});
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
      setError("Unable to load projects.");
    } finally {
      setLoading(false);
    }
  };

  // ======================================
  // LOAD CONSTRUCTION PROGRESS
  // ======================================

  const loadProgress = async (projectId) => {
    try {
      setLoading(true);
      setError("");

      const data = await getConstructionProgress(projectId);

      const progressMap = {};

      constructionStages.forEach((stage) => {
        progressMap[stage.value] = { ...emptyStage };
      });

      (data.progress || []).forEach((item) => {
        progressMap[item.stage] = {
          status: item.status,
          progress_percentage: item.progress_percentage,
          start_date: item.start_date || "",
          completion_date: item.completion_date || "",
          notes: item.notes || "",
        };
      });

      setProgress(progressMap);
    } catch (err) {
      setError("Unable to load construction progress.");
    } finally {
      setLoading(false);
    }
  };

  // ======================================
  // HANDLE FIELD CHANGES
  // ======================================

  const handleChange = (stage, field, value) => {
    setProgress((previous) => ({
      ...previous,
      [stage]: {
        ...previous[stage],
        [field]: value,
      },
    }));

    setMessage("");
  };

  // ======================================
  // SAVE STAGE PROGRESS
  // ======================================

  const handleSave = async (stage) => {
    try {
      setSavingStage(stage);
      setMessage("");
      setError("");

      const stageData = progress[stage];

      await updateConstructionProgress({
        project_id: Number(selectedProject),
        stage,
        status: stageData.status,
        progress_percentage: Number(stageData.progress_percentage),
        start_date: stageData.start_date || null,
        completion_date: stageData.completion_date || null,
        notes: stageData.notes,
      });

      setMessage(
        `${constructionStages.find((item) => item.value === stage)?.label} progress saved successfully.`
      );

      await loadProgress(selectedProject);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save progress."
      );
    } finally {
      setSavingStage("");
    }
  };

  // ======================================
  // PROGRESS CALCULATIONS
  // ======================================

  const averageProgress =
    constructionStages.length > 0
      ? Math.round(
          constructionStages.reduce(
            (total, stage) =>
              total +
              Number(progress[stage.value]?.progress_percentage || 0),
            0
          ) / constructionStages.length
        )
      : 0;

  const completedStages = constructionStages.filter(
    (stage) => progress[stage.value]?.status === "completed"
  ).length;

  const inProgressStages = constructionStages.filter(
    (stage) => progress[stage.value]?.status === "in_progress"
  ).length;

  // ======================================
  // STATUS ICON
  // ======================================

  const getStatusIcon = (status) => {
    if (status === "completed") {
      return <CheckCircle size={16} />;
    }

    if (status === "in_progress") {
      return <Clock size={16} />;
    }

    return <AlertCircle size={16} />;
  };

  // ======================================
  // REFRESH
  // ======================================

  const handleRefresh = () => {
    if (selectedProject) {
      setMessage("");
      setError("");
      loadProgress(selectedProject);
    }
  };

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <div className="quotation-page progress-tracking-page">

      {/* PAGE HEADER */}
      <div className="quotation-page-header">

        <div>
          <h2>Construction Progress Tracking</h2>

          <p>
            Monitor and update every stage of your construction projects.
          </p>
        </div>

        <button
          className="refresh-quotation-btn"
          onClick={handleRefresh}
          disabled={!selectedProject || loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="progress-success">
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="progress-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* PROJECT SELECTOR */}
      <section className="progress-project-selector">

        <div className="progress-project-label">
          <span className="progress-project-icon">
            <HardHat size={21} />
          </span>

          <div>
            <h3>Select Construction Project</h3>
            <p>
              Choose a project to manage its construction progress.
            </p>
          </div>
        </div>

        <select
          id="progress-project"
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
        <div className="progress-loading">
          <RefreshCw size={23} />
          <p>Loading construction progress...</p>
        </div>
      )}

      {/* NO PROJECTS */}
      {!loading && projects.length === 0 && (
        <div className="progress-empty">
          <HardHat size={40} />
          <h3>No Construction Projects Found</h3>
          <p>Create a project first in the My Projects section.</p>
        </div>
      )}

      {/* PROJECT PROGRESS */}
      {!loading && selectedProject && (

        <>

          {/* SUMMARY CARDS */}
          <section className="progress-overview">

            <div className="progress-overview-card">

              <span className="progress-overview-icon">
                <TrendingUp size={21} />
              </span>

              <span>Overall Progress</span>

              <strong>{averageProgress}%</strong>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${averageProgress}%` }}
                />
              </div>

              <small>Average progress across all stages</small>

            </div>

            <div className="progress-overview-card">

              <span className="progress-overview-icon progress-gold-icon">
                <Layers size={21} />
              </span>

              <span>Total Stages</span>

              <strong>{constructionStages.length}</strong>

              <small>Construction stages</small>

            </div>

            <div className="progress-overview-card">

              <span className="progress-overview-icon progress-green-icon">
                <CheckCircle size={21} />
              </span>

              <span>Completed Stages</span>

              <strong>{completedStages}</strong>

              <small>
                {completedStages} of {constructionStages.length} stages completed
              </small>

            </div>

          </section>

          {/* STAGE SECTION HEADING */}
          <div className="progress-stage-section-heading">

            <div>
              <h2>Construction Stages</h2>
              <p>
                Update the status and progress of each construction stage.
              </p>
            </div>

            <span className="progress-stage-count">
              {inProgressStages} In Progress
            </span>

          </div>

          {/* CONSTRUCTION STAGES */}
          <div className="progress-stage-list">

            {constructionStages.map((stage, index) => {
              const stageData = progress[stage.value] || emptyStage;

              return (

                <div
                  className="progress-stage-card"
                  key={stage.value}
                >

                  {/* STAGE HEADER */}
                  <div className="progress-stage-header">

                    <div className="progress-stage-title">

                      <span className="progress-stage-number">
                        {index + 1}
                      </span>

                      <div>
                        <h3>{stage.label}</h3>

                        <span
                          className={`progress-status ${stageData.status}`}
                        >
                          {getStatusIcon(stageData.status)}

                          {stageData.status.replace("_", " ")}
                        </span>
                      </div>

                    </div>

                    <strong className="stage-percentage">
                      {stageData.progress_percentage}%
                    </strong>

                  </div>

                  {/* STAGE PROGRESS BAR */}
                  <div className="progress-track stage-progress-track">

                    <div
                      className="progress-fill"
                      style={{
                        width: `${stageData.progress_percentage}%`,
                      }}
                    />

                  </div>

                  {/* STAGE FORM */}
                  <div className="progress-form-grid">

                    <div>
                      <label>Status</label>

                      <select
                        value={stageData.status}
                        onChange={(e) =>
                          handleChange(
                            stage.value,
                            "status",
                            e.target.value
                          )
                        }
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>

                    <div>
                      <label>Progress Percentage</label>

                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={stageData.progress_percentage}
                        onChange={(e) => {
                          const value = Math.max(
                            0,
                            Math.min(100, Number(e.target.value))
                          );

                          handleChange(
                            stage.value,
                            "progress_percentage",
                            value
                          );
                        }}
                      />
                    </div>

                    <div>
                      <label>
                        <CalendarDays size={14} />
                        Start Date
                      </label>

                      <input
                        type="date"
                        value={stageData.start_date}
                        onChange={(e) =>
                          handleChange(
                            stage.value,
                            "start_date",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div>
                      <label>
                        <CalendarDays size={14} />
                        Completion Date
                      </label>

                      <input
                        type="date"
                        value={stageData.completion_date}
                        onChange={(e) =>
                          handleChange(
                            stage.value,
                            "completion_date",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div className="progress-notes-field">
                      <label>Work Notes</label>

                      <textarea
                        rows="3"
                        placeholder="Enter construction updates..."
                        value={stageData.notes}
                        onChange={(e) =>
                          handleChange(
                            stage.value,
                            "notes",
                            e.target.value
                          )
                        }
                      />
                    </div>

                  </div>

                  {/* SAVE BUTTON */}
                  <div className="progress-stage-footer">

                    <button
                      className="create-quotation-btn"
                      onClick={() => handleSave(stage.value)}
                      disabled={savingStage !== ""}
                    >
                      <Save size={16} />

                      {savingStage === stage.value
                        ? "Saving..."
                        : "Save Progress"}
                    </button>

                  </div>

                </div>

              );
            })}

          </div>

        </>

      )}

    </div>
  );
}

export default ProgressTracking;