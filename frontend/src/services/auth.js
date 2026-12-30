export function saveAuthSession(token, user) {
  localStorage.setItem("authToken", token);
  localStorage.setItem("authUser", JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem("authToken");
  localStorage.removeItem("authUser");
}

export function getAuthToken() {
  return localStorage.getItem("authToken");
}

export function getCurrentUser() {
  const raw = localStorage.getItem("authUser");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getAuthToken());
}

export function isAdminUser() {
  const user = getCurrentUser();
  return Boolean(user && user.is_admin);
}
