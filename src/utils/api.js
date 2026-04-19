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
  const response = await fetch(url, options);
  return parseResponse(response);
};

export const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};
