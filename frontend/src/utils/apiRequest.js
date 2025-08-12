import { getAuthToken } from "./auth";
import { showError } from "./alerts";

// Ensure the base URL ends with a slash
const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

// Ensure endpoint starts with a slash
const normalizeEndpoint = (endpoint) => {
  if (!endpoint) return "/";
  return endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
};

export const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const normalizedEndpoint = normalizeEndpoint(endpoint);

  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  try {
    const url = `${API_BASE_URL}${normalizedEndpoint}`;
    console.log("API Request:", url);

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = "حدث خطأ ما";
      try {
        const error = await response.json();
        errorMessage = error.message || error.msg || errorMessage;
      } catch (parseError) {
        // If response is not JSON (like HTML 404 page), use status text
        errorMessage = `خطأ ${response.status}: ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    // Handle empty responses (like 204 No Content)
    if (response.status === 204) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("API Request Error:", error);
    showError(error.message);
    throw error;
  }
};
