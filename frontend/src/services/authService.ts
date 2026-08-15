// ============================================================
// AUTHENTICATION SERVICE
// Connects the React frontend to the FastAPI backend.
// ============================================================

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

const ACCESS_TOKEN_KEY = "brain_mri_access_token";
const USER_KEY = "brain_mri_user";


// ============================================================
// TYPES
// ============================================================

export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  role: "ADMIN" | "DOCTOR";
  is_active: boolean;
  created_at: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in_seconds: number;
  user: AuthUser;
}


// ============================================================
// LOGIN
// ============================================================

export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {

  const response = await fetch(
    `${API_BASE_URL}/auth/login`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        email,
        password,
      }),
    }
  );


  // ----------------------------------------------------------
  // BACKEND ERROR
  // ----------------------------------------------------------

  if (!response.ok) {

    let message =
      "Invalid email or password.";

    try {

      const errorData =
        await response.json();

      if (errorData?.detail) {
        message = errorData.detail;
      }

    } catch {
      // Keep default error message.
    }

    throw new Error(message);
  }


  // ----------------------------------------------------------
  // SUCCESS RESPONSE
  // ----------------------------------------------------------

  const data =
    (await response.json()) as LoginResponse;


  // ----------------------------------------------------------
  // STORE JWT
  // ----------------------------------------------------------

  localStorage.setItem(
    ACCESS_TOKEN_KEY,
    data.access_token
  );


  // ----------------------------------------------------------
  // STORE USER
  // ----------------------------------------------------------

  localStorage.setItem(
    USER_KEY,
    JSON.stringify(data.user)
  );


  return data;
}


// ============================================================
// LOGOUT
// ============================================================

export function logout(): void {

  localStorage.removeItem(
    ACCESS_TOKEN_KEY
  );

  localStorage.removeItem(
    USER_KEY
  );
}


// ============================================================
// GET ACCESS TOKEN
// ============================================================

export function getAccessToken(): string | null {

  return localStorage.getItem(
    ACCESS_TOKEN_KEY
  );
}


// ============================================================
// GET CURRENT USER FROM LOCAL STORAGE
// ============================================================

export function getStoredUser(): AuthUser | null {

  const userData =
    localStorage.getItem(USER_KEY);

  if (!userData) {
    return null;
  }

  try {

    return JSON.parse(
      userData
    ) as AuthUser;

  } catch {

    localStorage.removeItem(
      USER_KEY
    );

    return null;
  }
}


// ============================================================
// CHECK AUTHENTICATION
// ============================================================

export function isAuthenticated(): boolean {

  const token =
    getAccessToken();

  return Boolean(token);
}


// ============================================================
// CHECK ADMIN ROLE
// ============================================================

export function isAdmin(): boolean {

  const user =
    getStoredUser();

  return user?.role === "ADMIN";
}


// ============================================================
// CHECK DOCTOR ROLE
// ============================================================

export function isDoctor(): boolean {

  const user =
    getStoredUser();

  return user?.role === "DOCTOR";
}


// ============================================================
// GET CURRENT USER FROM BACKEND
// ============================================================

export async function getCurrentUser(): Promise<AuthUser> {

  const token =
    getAccessToken();

  if (!token) {
    throw new Error(
      "No authentication token found."
    );
  }


  const response = await fetch(
    `${API_BASE_URL}/auth/me`,
    {
      method: "GET",

      headers: {
        Authorization:
          `Bearer ${token}`,
      },
    }
  );


  if (!response.ok) {

    // Token is no longer valid.
    if (
      response.status === 401 ||
      response.status === 403
    ) {
      logout();
    }

    throw new Error(
      "Unable to retrieve current user."
    );
  }


  const user =
    (await response.json()) as AuthUser;


  // Keep local user information synchronized
  // with the backend.

  localStorage.setItem(
    USER_KEY,
    JSON.stringify(user)
  );


  return user;
}


// ============================================================
// AUTHENTICATED API REQUEST HELPER
// ============================================================

export async function authenticatedFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {

  const token =
    getAccessToken();

  if (!token) {

    throw new Error(
      "User is not authenticated."
    );
  }


  const headers = new Headers(
    options.headers
  );


  headers.set(
    "Authorization",
    `Bearer ${token}`
  );


  const response =
    await fetch(
      `${API_BASE_URL}${endpoint}`,
      {
        ...options,
        headers,
      }
    );


  // ----------------------------------------------------------
  // INVALID / EXPIRED TOKEN
  // ----------------------------------------------------------

  if (
    response.status === 401 ||
    response.status === 403
  ) {

    logout();
  }


  return response;
}