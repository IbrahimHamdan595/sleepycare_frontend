const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://sleepycare-backend.onrender.com";

export interface ApiError {
  /** A message, or a list of messages for form validation errors. */
  detail: string | string[];
  /** Extra fields some errors carry, such as product_id. */
  [key: string]: unknown;
}

const messageFrom = (error: ApiError, status: number) =>
  Array.isArray(error.detail) ? error.detail.join(". ") : error.detail || `HTTP ${status}`;

/** A failed API call: the readable message, plus the status and the server's whole reply. */
export class ApiRequestError extends Error {
  constructor(
    public status: number,
    public body: ApiError
  ) {
    super(messageFrom(body, status));
  }
}

// Token expiry handling callback
let onTokenExpired: (() => void) | null = null;

export function setOnTokenExpired(callback: () => void) {
  onTokenExpired = callback;
}

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.loadToken();
  }

  private loadToken() {
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("token");
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== "undefined") {
      if (token) {
        localStorage.setItem("token", token);
      } else {
        localStorage.removeItem("token");
      }
    }
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    // Ensure token is loaded from localStorage
    if (typeof window !== "undefined" && !this.token) {
      this.loadToken();
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    // Merge with any additional headers
    if (options.headers) {
      Object.assign(headers, options.headers);
    }

    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      // Handle 401 Unauthorized - token expired or invalid
      if (response.status === 401) {
        this.setToken(null);
        localStorage.removeItem("auth-storage");
        if (onTokenExpired) {
          onTokenExpired();
        }
      }

      const error: ApiError = await response.json().catch(() => ({
        detail: "An error occurred",
      }));
      console.error("API Error:", error);
      throw new ApiRequestError(response.status, error);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "GET" });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }

  // Form data for login (OAuth2PasswordRequestForm)
  async postForm<T>(
    endpoint: string,
    data: Record<string, string> | FormData
  ): Promise<T> {
    const headers: Record<string, string> = {};

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    let body: URLSearchParams | FormData;

    // Check if data is FormData
    if (data instanceof FormData) {
      body = data;
      // Don't set Content-Type for FormData - browser will set it with boundary
    } else {
      // Handle URLSearchParams for OAuth2
      const formData = new URLSearchParams();
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value);
      });
      body = formData;
      headers["Content-Type"] = "application/x-www-form-urlencoded";
    }

    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      method: "POST",
      headers,
      body,
    });

    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({
        detail: "An error occurred",
      }));
      throw new ApiRequestError(response.status, error);
    }

    return response.json();
  }

  async putForm<T>(endpoint: string, data: FormData): Promise<T> {
    const headers: Record<string, string> = {};

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      method: "PUT",
      headers,
      body: data,
    });

    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({
        detail: "An error occurred",
      }));
      throw new ApiRequestError(response.status, error);
    }

    return response.json();
  }
}

export const apiClient = new ApiClient(API_URL);
