
import axios from "axios";

const AI_API_URL = "http://127.0.0.1:8000";
let accessToken = null;
// Image prediction
export const predictDisaster = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post(
    `${AI_API_URL}/predict`,
    formData
  );

  return response.data;
};

// NLP text prediction
export const predictDisasterText = async (text) => {
  const response = await axios.post(
    `${AI_API_URL}/predict-text`,
    {
      text: text,
    }
  );

  return response.data;
};

// Submit authenticated citizen report
export const submitReport = async (report) => {

  const token = getAccessToken();

  if (!token) {
    throw new Error("Please log in before submitting a report.");
  }

  const response = await axios.post(
    `${AI_API_URL}/reports`,
    report,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Retrieve report corroboration results
export const getReportAssessment = async (reportId) => {
  const response = await axios.get(
    `${AI_API_URL}/reports/${reportId}/assessment`
  );

  return response.data;
};
// Register a new user
export const registerUser = async (userData) => {
  const response = await axios.post(
    `${AI_API_URL}/auth/register`,
    userData
  );

  return response.data;
};


// Login
export const loginUser = async (credentials) => {
  const response = await axios.post(
    `${AI_API_URL}/auth/login`,
    credentials
  );

  accessToken = response.data.access_token;

  return response.data;
};


// Retrieve authentication token
export const getAccessToken = () => {
  return accessToken;
};


// Retrieve authenticated user profile
export const getCurrentUser = async () => {
  const response = await axios.get(
    `${AI_API_URL}/auth/me`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  return response.data;
};


// Logout
export const logoutUser = () => {
  accessToken = null;
};


// Check whether a login token is present
export const isAuthenticated = () => {
  return Boolean(accessToken);
};

// Retrieve all citizen reports
export const listReports = async () => {
  const response = await axios.get(
    `${AI_API_URL}/reports`
  );

  return response.data;
};

// Reassess an existing report
export const reassessReport = async (reportId) => {
  const response = await axios.post(
    `${AI_API_URL}/reports/${reportId}/reassess`,
    null,
    { timeout: 1200000 }
  );

  return response.data;
};