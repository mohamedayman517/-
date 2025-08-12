// Get authentication token from localStorage
export function getAuthToken() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.token || null;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
}

// Check if user is authenticated
export function isAuthenticated() {
  return !!getAuthToken();
}

// Get current user data
export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}');
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

// Check if current user has a specific role
export function hasRole(role) {
  const user = getCurrentUser();
  return user?.role === role;
}

// Check if current user is a professor
export function isProfessor() {
  return hasRole('professor');
}

// Check if current user is a student
export function isStudent() {
  return hasRole('student');
}
