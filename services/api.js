const BASE_URL = "http://192.168.1.13:5000";

const handleRes = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
};

export const getTasks = (userId) =>
  fetch(`${BASE_URL}/tasks/${encodeURIComponent(userId)}`).then(handleRes);

export const createTask = (task) =>
  fetch(`${BASE_URL}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  }).then(handleRes);

export const updateTask = (id, updates) =>
  fetch(`${BASE_URL}/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  }).then(handleRes);

export const deleteTask = (id) =>
  fetch(`${BASE_URL}/tasks/${id}`, { method: "DELETE" }).then(handleRes);
