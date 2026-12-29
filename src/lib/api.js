export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "https://job-filder-server.vercel.app"
).replace(/\/+$/, "");

const TOKEN_STORAGE_KEY = "jf_token";

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiFetch(path, options = {}) {
  const token = getStoredToken();
  const headers = { ...(options.headers || {}) };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const message =
      data?.error ||
      data?.message ||
      `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.isJson = isJson;
    throw error;
  }

  return data;
}

// Auth
export const registerUser = (payload) =>
  apiFetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const loginUser = (payload) =>
  apiFetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const fetchMe = () => apiFetch("/api/auth/me");

export const updateProfile = (payload) =>
  apiFetch("/api/auth/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

// Jobs & Companies
export async function fetchAllJobs(params, signal) {
  const searchParams = new URLSearchParams();
  const allowedKeys = [
    "category",
    "featured",
    "jobType",
    "workMode",
    "search",
    "company",
    "status",
    "minSalary",
    "maxSalary",
    "sort",
    "page",
    "limit",
  ];
  for (const key of allowedKeys) {
    const value = params?.[key];
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const query = searchParams.toString();
  return apiFetch(`/allJobs${query ? `?${query}` : ""}`, { signal });
}

export async function fetchJobById(id, signal) {
  if (!id) return null;
  try {
    return await apiFetch(`/jobs/${encodeURIComponent(id)}`, { signal });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    if (error.isJson && (error.status === 400 || error.status === 404)) {
      return null;
    }
    throw error;
  }
}

export const incrementJobView = (id) =>
  apiFetch(`/api/jobs/${encodeURIComponent(id)}/view`, {
    method: "POST",
  }).catch(() => {});

export const createJob = (payload) =>
  apiFetch("/api/jobs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const updateJob = (id, payload) =>
  apiFetch(`/api/jobs/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const deleteJob = (id) =>
  apiFetch(`/api/jobs/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

export const fetchCategories = (signal) =>
  apiFetch("/categoryList", { signal });

export const fetchCompanies = (signal) =>
  apiFetch("/api/companies", { signal });

export const fetchCompanyBySlug = (slug, signal) =>
  apiFetch(`/api/companies/${encodeURIComponent(slug)}`, { signal });

// Saved Jobs
export const fetchSavedJobs = (signal) =>
  apiFetch("/api/saved-jobs", { signal });

export const saveJob = (jobId) =>
  apiFetch(`/api/saved-jobs/${encodeURIComponent(jobId)}`, { method: "POST" });

export const removeSavedJob = (jobId) =>
  apiFetch(`/api/saved-jobs/${encodeURIComponent(jobId)}`, {
    method: "DELETE",
  });

// Applications
export const submitApplication = (payload) =>
  apiFetch("/api/applications", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const fetchMyApplications = (signal) =>
  apiFetch("/api/applications/mine", { signal });

export const fetchAllApplications = (params, signal) => {
  const sp = new URLSearchParams();
  if (params?.status && params.status !== "all") sp.set("status", params.status);
  if (params?.jobId) sp.set("jobId", params.jobId);
  if (params?.search) sp.set("search", params.search);
  const query = sp.toString();
  return apiFetch(`/api/applications${query ? `?${query}` : ""}`, { signal });
};

export const updateApplicationStatus = (id, payload) =>
  apiFetch(`/api/applications/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export async function fetchApplicationResumeBlobUrl(applicationId) {
  const token = getStoredToken();
  const response = await fetch(
    `${API_BASE_URL}/api/applications/${encodeURIComponent(applicationId)}/resume`,
    {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }
  );
  if (!response.ok) {
    let message = `Could not load resume (${response.status})`;
    try {
      const errData = await response.json();
      if (errData?.error) message = errData.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(message);
  }
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

// Newsletter & Job Alerts
export const subscribeEmail = (email) =>
  apiFetch("/addEmail", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

export const fetchAlerts = (all = false, signal) =>
  apiFetch(`/api/alerts${all ? "?all=true" : ""}`, { signal });

export const createAlert = (payload) =>
  apiFetch("/api/alerts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const deleteAlert = (id) =>
  apiFetch(`/api/alerts/${encodeURIComponent(id)}`, { method: "DELETE" });

export const triggerJobAlertsDigest = () =>
  apiFetch("/api/schedules/job-alerts", { method: "POST" });

// Analytics
export const fetchAnalytics = (signal) =>
  apiFetch("/api/analytics", { signal });

// AI Features
export const analyzeResumeMatch = (payload) =>
  apiFetch("/api/ai/match-resume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const generateCoverLetter = (payload) =>
  apiFetch("/api/ai/cover-letter", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const generateJobDescription = (payload) =>
  apiFetch("/api/ai/generate-job", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
