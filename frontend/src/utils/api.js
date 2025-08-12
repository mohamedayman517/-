const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export async function apiRequest(endpoint, options = {}) {
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint}`;

  // Get token from local storage if available
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = user?.token;

  // Set default headers
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (!response.ok) {
      let errorData;
      try {
        // Try to parse error response as JSON
        const text = await response.text();
        errorData = text ? JSON.parse(text) : {};
      } catch (e) {
        // If not JSON, use the status text
        errorData = { message: response.statusText };
      }
      
      const error = new Error(errorData.message || `API request failed with status ${response.status}`);
      error.status = response.status;
      error.data = errorData;
      error.url = url;
      error.method = options.method || 'GET';
      console.error('API Error:', {
        url,
        status: response.status,
        statusText: response.statusText,
        method: options.method || 'GET',
        headers: options.headers,
        body: options.body,
        errorData
      });
      throw error;
    }

    // For 204 No Content responses
    if (response.status === 204) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("API request failed:", error);
    throw error;
  }
}
