const API_BASE_URL = (process.env.REACT_APP_API_URL || "").trim().replace(/\/+$/, "");

const resolveApiUrl = (url) => {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  const normalizedPath = url.startsWith("/") ? url : `/${url}`;

  if (!API_BASE_URL) {
    return normalizedPath;
  }

  if (API_BASE_URL.endsWith("/api") && normalizedPath.startsWith("/api")) {
    return `${API_BASE_URL}${normalizedPath.slice(4)}`;
  }

  return `${API_BASE_URL}${normalizedPath}`;
};

const parseResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const message = payload?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  if (!isJson) {
    throw new Error("Server returned a non-JSON response");
  }

  return payload;
};

export const apiRequest = async (url, options = {}) => {
  const response = await fetch(resolveApiUrl(url), options);
  return parseResponse(response);
};

export const apiUrl = (url) => resolveApiUrl(url);

export const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};
