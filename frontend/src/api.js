const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

function getToken() {
  return localStorage.getItem("cyberstudy_token");
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Token ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    if (payload.detail) {
      throw new Error(payload.detail);
    }
    const firstFieldError = Object.values(payload).find((value) => Array.isArray(value) && value.length > 0);
    if (firstFieldError) {
      throw new Error(firstFieldError[0]);
    }
    throw new Error("Erro na requisição");
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export async function fetchTopics() {
  return request("/topics/");
}

export async function createTopic(data) {
  return request("/topics/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateTopic(id, data) {
  return request(`/topics/${id}/`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function createSubtopic(parentId, data) {
  return request(`/topics/${parentId}/subtopics/`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function deleteTopic(id) {
  return request(`/topics/${id}/`, {
    method: "DELETE",
  });
}

export async function login(username, password) {
  const data = await request("/auth/login/", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  localStorage.setItem("cyberstudy_token", data.token);
  localStorage.setItem("cyberstudy_username", data.username);
  return data;
}

export async function logout() {
  try {
    await request("/auth/logout/", { method: "POST" });
  } finally {
    localStorage.removeItem("cyberstudy_token");
    localStorage.removeItem("cyberstudy_username");
  }
}
