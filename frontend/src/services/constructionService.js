
import axios from "axios";

const API_URL = "http://127.0.0.1:8000/api/construction-requests/";

export const getConstructionRequests = async () => {
  try {
    const response = await axios.get(API_URL);
    return response.data;
  } catch (error) {
    console.error("Error fetching construction requests:", error);
    throw error;
  }
};

export const updateConstructionRequestStatus = async (
  requestId,
  newStatus
) => {
  try {
    const response = await axios.patch(
      `http://127.0.0.1:8000/api/construction-requests/${requestId}/status/`,
      {
        status: newStatus,
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error updating construction request:", error);
    throw error;
  }
};
export const getQuotations = async () => {
  try {
    const response = await axios.get(
      "http://127.0.0.1:8000/api/quotations/"
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching quotations:", error);
    throw error;
  }
};


export const createQuotation = async (quotationData) => {
  try {
    const response = await axios.post(
      "http://127.0.0.1:8000/api/quotations/create/",
      quotationData
    );

    return response.data;
  } catch (error) {
    console.error("Error creating quotation:", error);
    throw error;
  }
};

export const updateQuotationStatus = async (
  quotationId,
  newStatus
) => {
  try {
    const response = await axios.patch(
      `http://127.0.0.1:8000/api/quotations/${quotationId}/status/`,
      { status: newStatus }
    );

    return response.data;
  } catch (error) {
    console.error("Error updating quotation status:", error);
    throw error;
  }
};

export const getProjects = async () => {
  try {
    const response = await axios.get(
      "http://127.0.0.1:8000/api/projects/"
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching projects:", error);
    throw error;
  }
};


export const createProject = async (projectData) => {
  try {
    const response = await axios.post(
      "http://127.0.0.1:8000/api/projects/create/",
      projectData
    );

    return response.data;
  } catch (error) {
    console.error("Error creating project:", error);
    throw error;
  }
};
// Get Construction Progress
export const getConstructionProgress = async (projectId) => {
  try {
    const response = await axios.get(
      `http://127.0.0.1:8000/api/construction-progress/?project_id=${projectId}`
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching construction progress:", error);
    throw error;
  }
};

// Save or Update Construction Progress
export const updateConstructionProgress = async (progressData) => {
  try {
    const response = await axios.post(
      "http://127.0.0.1:8000/api/construction-progress/update/",
      progressData
    );

    return response.data;
  } catch (error) {
    console.error("Error saving construction progress:", error);
    throw error;
  }
};

// Get Project Expenses
export const getProjectExpenses = async (projectId = null) => {
  try {
    const url = projectId
      ? `http://127.0.0.1:8000/api/expenses/?project_id=${projectId}`
      : "http://127.0.0.1:8000/api/expenses/";

    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching project expenses:", error);
    throw error;
  }
};

// Add Project Expense
export const addProjectExpense = async (expenseData) => {
  try {
    const response = await axios.post(
      "http://127.0.0.1:8000/api/expenses/add/",
      expenseData
    );

    return response.data;
  } catch (error) {
    console.error("Error adding project expense:", error);
    throw error;
  }
};
export const getProjectPayments = async (projectId = null) => {
  try {
    const url = projectId
      ? `http://127.0.0.1:8000/api/payments/?project_id=${projectId}`
      : "http://127.0.0.1:8000/api/payments/";

    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching project payments:", error);
    throw error;
  }
};

// Add Project Payment
export const addProjectPayment = async (paymentData) => {
  try {
    const response = await axios.post(
      "http://127.0.0.1:8000/api/payments/add/",
      paymentData
    );
    return response.data;
  } catch (error) {
    console.error("Error adding project payment:", error);
    throw error;
  }
};

// Update Payment Status
export const updatePaymentStatus = async (paymentId, newStatus) => {
  try {
    const response = await axios.patch(
      `http://127.0.0.1:8000/api/payments/${paymentId}/status/`,
      { status: newStatus }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating payment status:", error);
    throw error;
  }
};
// Get Notifications
export const getNotifications = async () => {
  try {
    const response = await axios.get(
      "http://127.0.0.1:8000/api/notifications/"
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching notifications:", error);
    throw error;
  }
};

// Add Notification
export const addNotification = async (notificationData) => {
  try {
    const response = await axios.post(
      "http://127.0.0.1:8000/api/notifications/add/",
      notificationData
    );
    return response.data;
  } catch (error) {
    console.error("Error adding notification:", error);
    throw error;
  }
};

// Mark Notification as Read
export const markNotificationAsRead = async (notificationId) => {
  try {
    const response = await axios.patch(
      `http://127.0.0.1:8000/api/notifications/${notificationId}/read/`
    );
    return response.data;
  } catch (error) {
    console.error("Error marking notification as read:", error);
    throw error;
  }
};