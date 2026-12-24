import axios, {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import type {
  FilterCategories,
  ModelType,
  RecordDetailsResponse,
} from "~/types";

// Public URL of the Django app, used for API calls and links to Django pages (e.g. /admin).
export const djangoBaseUrl = (
  (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:8000"
).replace(/\/+$/, "");

const baseURL = `${djangoBaseUrl}/`;

// Django returns media as a bare filename; it is served under MEDIA_URL ("/media/").
export const mediaUrl = (file: string) => `/media/${file.replace(/^\/+/, "")}`;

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
  },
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

export async function fetchRecordDetails(
  modelType: ModelType | "Resourcesactivityevents" | "resourcesactivityevents",
  id: string,
): Promise<RecordDetailsResponse> {
  const resp = await tekdbApi.get<RecordDetailsResponse>(
    `/api/explore/${modelType}/${id}/`,
  );
  return resp.data;
}

type DownloadFormat = "csv" | "xlsx";

export async function exportRecord({
  format,
  modelType,
  id,
}: {
  format: DownloadFormat;
  modelType: ModelType;
  id: string;
}): Promise<void> {
  const response = await tekdbApi.get<Blob>(
    `/api/export/${modelType}/${id}/${format}/`,
    { responseType: "blob" },
  );

  // Trigger a browser download of the exported file
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${modelType}_${id}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function exportRecords({
  query,
  categories,
  format,
}: {
  query: string;
  categories: FilterCategories[];
  format: DownloadFormat;
}): Promise<void> {
  const response = await tekdbApi.get<Blob>(`/api/export/`, {
    params: {
      query,
      file_format: format,
      ...Object.fromEntries(categories.map((category) => [category, "true"])),
    },
    responseType: "blob",
  });

  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = `TEK_RESULTS.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
