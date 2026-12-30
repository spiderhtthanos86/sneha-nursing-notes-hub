import axios from "axios";

// Shared Axios client sending HttpOnly auth cookies securely on every request.
// On Vercel, leaving VITE_BACKEND_URL empty uses the same-origin /api/* proxy rewrite
// in vercel.json so cookies are 1st-party (works on Safari/iOS too).
const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL || "",
  withCredentials: true,
});

export default api;
