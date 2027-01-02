import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

// Image prediction
export const predictDisaster = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/predict", formData);
  return response.data;
};

// NLP text prediction
export const predictDisasterText = async (text) => {
  const response = await api.post("/predict-text", {
    text: text,
  });

  return response.data;
};

// Submit authenticated citizen report
export const submitReport = async (report) => {
  const response = await api.post("/reports", report);
  return response.data;
};

// Retrieve report corroboration results
export const getReportAssessment = async (reportId) => {
  const response = await api.get(`/reports/${reportId}/assessment`);

  return response.data;
};

// Register a new user
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);

  return response.data;
};

// Start browser login session
export const loginUser = async (credentials) => {
  const response = await api.post("/auth/session", credentials);

  return response.data;
};

// Retrieve authenticated user
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

// Logout
export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

// Retrieve all citizen reports
export const listReports = async () => {
  const response = await api.get("/reports");
  return response.data;
};

// Reassess an existing report
export const reassessReport = async (reportId) => {
  const response = await api.post(`/reports/${reportId}/reassess`, null, {
    timeout: 1200000,
  });

  return response.data;
};
