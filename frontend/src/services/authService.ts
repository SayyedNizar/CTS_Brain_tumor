export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  role: "ADMIN" | "DOCTOR";
  is_active: boolean;
  created_at: string;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in_seconds: number;
  user: AuthUser;
}

const AUTH_KEY = "brain_mri_authenticated";
const TOKEN_KEY = "brain_mri_token";
const USER_KEY = "brain_mri_user";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return localStorage.getItem(AUTH_KEY) === "true" && getToken() !== null;
}

export function isAdmin(): boolean {
  const user = getStoredUser();
  return isAuthenticated() && user?.role === "ADMIN";
}

async function parseError(
  response: Response
): Promise<string> {
  try {
    const body = await response.json();
    if (typeof body.detail === "string") {
      return body.detail;
    }
  } catch {
    // fall through to default message
  }
  return "Unable to connect to the server. Please try again.";
}

/**
 * Called by services on a 401: the token is missing or
 * expired, so clear the session and send the user back
 * to the login page instead of showing confusing
 * "not connected" errors on individual pages.
 */
export function handleUnauthorized(): void {
  logout();
  window.location.href = "/login";
}

export async function login(
  email: string,
  password: string,
  portal: "doctor" | "admin" = "doctor"
): Promise<AuthUser> {
  const response = await fetch("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, portal }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  const data = (await response.json()) as TokenResponse;

  localStorage.setItem(TOKEN_KEY, data.access_token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  localStorage.setItem(AUTH_KEY, "true");

  return data.user;
}

export async function register(
  fullName: string,
  email: string,
  password: string
): Promise<AuthUser> {
  const response = await fetch("/api/v1/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: fullName,
      email,
      password,
    }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  const data = (await response.json()) as TokenResponse;

  localStorage.setItem(TOKEN_KEY, data.access_token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  localStorage.setItem(AUTH_KEY, "true");

  return data.user;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const token = getToken();
  if (!token) return null;

  try {
    const response = await fetch("/api/v1/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      logout();
      return null;
    }

    const user = (await response.json()) as AuthUser;
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  } catch {
    return getStoredUser();
  }
}

export function logout(): void {
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/** Authorization header for API calls made by other services. */
export function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
