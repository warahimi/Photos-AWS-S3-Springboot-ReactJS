import axios from "axios";

const VITE_API_BASE = 'http://localhost:8080';


const api = axios.create({
  baseURL: VITE_API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Upload (multipart/form-data)
export async function uploadPhoto(file) {
  const form = new FormData();
  form.append("file", file);
  const res = await api.post("/api/photos/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data; // string message or URL
}

// List all photo URLs (strings)
export async function listPhotos() {
  const res = await api.get("/api/photos");
  return res.data; // string[]
}

// Get public URL for a specific file (backend returns URL string)
export async function getPhotoUrl(fileName) {
  const res = await api.get(`/api/photos/${encodeURIComponent(fileName)}`);
  return res.data; // string
}

// Delete a photo by name
export async function deletePhoto(fileName) {
  const res = await api.delete(`/api/photos/${encodeURIComponent(fileName)}`);
  return res.data; // string
}

export default api;
