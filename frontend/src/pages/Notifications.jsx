
import { useEffect, useState } from "react";

import {
  getNotifications,
  addNotification,
  markNotificationAsRead,
} from "../services/constructionService";

import {
  Bell,
  RefreshCw,
  Plus,
  CheckCircle,
  Clock,
  FileText,
  HardHat,
  CreditCard,
  ClipboardList,
  X,
  AlertCircle,
  Check,
  Inbox,
} from "lucide-react";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [markingId, setMarkingId] = useState(null);

  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    notification_type: "general",
  });

  // ======================================
  // COUNTS
  // ======================================

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  const readCount = notifications.length - unreadCount;

  const filteredNotifications = notifications.filter((item) => {
    if (filter === "unread") return !item.is_read;
    if (filter === "read") return item.is_read;
    return true;
  });

  // ======================================
  // LOAD NOTIFICATIONS
  // ======================================

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getNotifications();

      setNotifications(data.notifications || []);
    } catch (err) {
      console.error("Unable to load notifications:", err);
      setError("Unable to load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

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
      title: "",
      message: "",
      notification_type: "general",
    });
  };

  // ======================================
  // ADD NOTIFICATION
  // ======================================

  const handleAddNotification = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await addNotification(formData);

      if (response.status === "success") {
        setMessage("Notification created successfully!");
        setShowModal(false);
        resetForm();

        await loadNotifications();
      } else {
        setError(
          response.message || "Unable to create notification."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create notification."
      );
    } finally {
      setSaving(false);
    }
  };

  // ======================================
  // MARK AS READ
  // ======================================

  const handleMarkAsRead = async (notificationId) => {
    try {
      setError("");
      setMessage("");
      setMarkingId(notificationId);

      await markNotificationAsRead(notificationId);

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notificationId
            ? { ...item, is_read: true }
            : item
        )
      );

      setMessage("Notification marked as read.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update notification."
      );
    } finally {
      setMarkingId(null);
    }
  };

  // ======================================
  // DATE FORMAT
  // ======================================

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    return new Date(dateValue).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ======================================
  // NOTIFICATION ICON
  // ======================================

  const getNotificationIcon = (type) => {
    const icons = {
      request: ClipboardList,
      quotation: FileText,
      project: HardHat,
      payment: CreditCard,
      general: Bell,
    };

    const Icon = icons[type] || Bell;

    return <Icon size={22} />;
  };

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <div className="quotation-page notifications-page">

      {/* PAGE HEADER */}
      <div className="quotation-page-header">

        <div>
          <h2>Notifications Centre</h2>

          <p>
            Stay updated with construction requests, projects,
            quotations and payments.
          </p>
        </div>

        <div className="expenses-header-actions">

          <button
            className="refresh-quotation-btn"
            onClick={loadNotifications}
            disabled={loading}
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
          >
            <Plus size={17} />
            Add Notification
          </button>

        </div>

      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="notification-alert notification-success-alert">
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="notification-alert notification-error-alert">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}
      <section className="notification-summary-grid">

        <div className="notification-summary-card">

          <span className="notification-summary-icon">
            <Bell size={22} />
          </span>

          <p>Total Notifications</p>

          <h2>{notifications.length}</h2>

          <small>All notifications received</small>

        </div>

        <div className="notification-summary-card">

          <span className="notification-summary-icon notification-gold-icon">
            <Clock size={22} />
          </span>

          <p>Unread Notifications</p>

          <h2>{unreadCount}</h2>

          <small>Notifications awaiting attention</small>

        </div>

        <div className="notification-summary-card">

          <span className="notification-summary-icon notification-green-icon">
            <CheckCircle size={22} />
          </span>

          <p>Read Notifications</p>

          <h2>{readCount}</h2>

          <small>Notifications already viewed</small>

        </div>

      </section>

      {/* NOTIFICATION HISTORY */}
      <section className="notification-history-section">

        <div className="notification-history-header">

          <div>
            <h2>Recent Notifications</h2>

            <p>
              View and manage all your notifications.
            </p>
          </div>

          <span className="notification-record-count">
            {filteredNotifications.length} Records
          </span>

        </div>

        {/* FILTER BUTTONS */}
        <div className="notification-filters">

          <button
            type="button"
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            All
            <span>{notifications.length}</span>
          </button>

          <button
            type="button"
            className={filter === "unread" ? "active" : ""}
            onClick={() => setFilter("unread")}
          >
            Unread
            <span>{unreadCount}</span>
          </button>

          <button
            type="button"
            className={filter === "read" ? "active" : ""}
            onClick={() => setFilter("read")}
          >
            Read
            <span>{readCount}</span>
          </button>

        </div>

        {/* NOTIFICATION LIST */}
        {loading ? (

          <div className="notification-empty">
            <RefreshCw size={25} />
            <p>Loading notifications...</p>
          </div>

        ) : filteredNotifications.length === 0 ? (

          <div className="notification-empty">
            <Inbox size={38} />

            <h3>No Notifications Found</h3>

            <p>
              Notifications will appear here when they are created.
            </p>
          </div>

        ) : (

          <div className="notification-list">

            {filteredNotifications.map((item) => (

              <div
                className={`notification-card ${
                  item.is_read ? "read" : "unread"
                }`}
                key={item.id}
              >

                {/* ICON */}
                <div className="notification-icon">
                  {getNotificationIcon(item.notification_type)}
                </div>

                {/* CONTENT */}
                <div className="notification-content">

                  <div className="notification-title-row">

                    <h3>{item.title}</h3>

                    {!item.is_read && (
                      <span className="notification-new">
                        New
                      </span>
                    )}

                  </div>

                  <p>{item.message}</p>

                  <div className="notification-meta">

                    <span className="notification-category">
                      {item.notification_type_display ||
                        item.notification_type}
                    </span>

                    {item.project_name && (
                      <span>
                        Project: {item.project_name}
                      </span>
                    )}

                    <span>
                      {formatDate(item.created_at)}
                    </span>

                  </div>

                </div>

                {/* ACTION */}
                <div className="notification-actions">

                  {item.is_read ? (

                    <span className="notification-read-label">
                      <Check size={15} />
                      Read
                    </span>

                  ) : (

                    <button
                      className="mark-read-btn"
                      onClick={() => handleMarkAsRead(item.id)}
                      disabled={markingId === item.id}
                    >
                      <Check size={15} />

                      {markingId === item.id
                        ? "Updating..."
                        : "Mark as Read"}
                    </button>

                  )}

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

      {/* ADD NOTIFICATION MODAL */}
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
            className="request-modal expense-modal notification-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <div>
                <h2>Add New Notification</h2>

                <p>
                  Create a notification for your construction updates.
                </p>
              </div>

              <button
                className="modal-close"
                type="button"
                disabled={saving}
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleAddNotification}>

              <div className="modal-body">

                <label>Notification Title *</label>

                <input
                  type="text"
                  name="title"
                  placeholder="Enter notification title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />

                <label>Notification Type *</label>

                <select
                  name="notification_type"
                  value={formData.notification_type}
                  onChange={handleInputChange}
                  required
                >
                  <option value="request">
                    Construction Request
                  </option>

                  <option value="quotation">
                    Quotation Update
                  </option>

                  <option value="project">
                    Project Update
                  </option>

                  <option value="payment">
                    Payment Update
                  </option>

                  <option value="general">
                    General
                  </option>
                </select>

                <label>Notification Message *</label>

                <textarea
                  name="message"
                  rows="4"
                  placeholder="Enter notification details..."
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                />

              </div>

              <div className="modal-footer">

                <button
                  type="button"
                  className="modal-close-btn"
                  disabled={saving}
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="create-quotation-btn"
                  disabled={saving}
                >
                  <Plus size={16} />
                  {saving ? "Saving..." : "Save Notification"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Notifications;
