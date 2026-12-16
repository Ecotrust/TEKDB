import axios, {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";

const baseURL =
  (import.meta.env.VITE_API_BASE_URL as string) || `http://localhost:8000/`;

export type AuthSessionResponse = {
  authenticated: boolean;
  username: string | null;
};

export const tekdbApi = axios.create({
  baseURL,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  xsrfCookieName: "csrftoken",
  xsrfHeaderName: "X-CSRFToken",
  withCredentials: true,
});

// interceptor to apply auth token to axios requests
tekdbApi.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    config.headers = config.headers ?? {};
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const returnOnSuccess = (response: AxiosResponse) => response;

export const redirectOnUnauthorized = (error: AxiosError) => {
  return Promise.reject(error);
};

tekdbApi.interceptors.response.use(returnOnSuccess, redirectOnUnauthorized);

// Helper to prime CSRF cookie and token
export async function primeCsrf(): Promise<string> {
  const resp = await tekdbApi.get("/api/csrf/");
  const token = (resp.data?.csrfToken as string) || "";

  return token;
}

export async function getAuthSession(): Promise<AuthSessionResponse> {
  const resp = await tekdbApi.get<AuthSessionResponse>("/api/auth/session/");
  return resp.data;
}

export type RecordDetailsResponse = {
  id: string;
  model: string;
  record: Record<string, unknown>;
};

export async function fetchRecordDetails(
  modelType: string,
  id: string
): Promise<RecordDetailsResponse> {
  const resp = await tekdbApi.get<RecordDetailsResponse>(
    `/api/explore/${modelType}/${id}/`
  );
  return resp.data;
}
