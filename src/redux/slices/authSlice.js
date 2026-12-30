import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";

// Cryptographically random guest ID (replaces predictable timestamp IDs)
const generateSecureGuestId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `guest_${crypto.randomUUID()}`;
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `guest_${hex}`;
};

const isLegacyTimestampGuestId = (id) =>
  typeof id === "string" && /^guest_\d{10,14}$/.test(id);

const loadOrCreateGuestId = () => {
  const existing = localStorage.getItem("guestId");
  if (existing && !isLegacyTimestampGuestId(existing) && /^[a-zA-Z0-9_-]{8,100}$/.test(existing)) {
    return existing;
  }
  const fresh = generateSecureGuestId();
  localStorage.setItem("guestId", fresh);
  return fresh;
};

// Clear any legacy plaintext JWT previously stored in localStorage
localStorage.removeItem("userToken");

const initialGuestId = loadOrCreateGuestId();

const initialState = {
  user: null,
  guestId: initialGuestId,
  authChecked: false,
  loading: false,
  error: null,
};

// Verify active HttpOnly cookie session & real role directly with backend
export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/api/users/profile");
      localStorage.setItem("userInfo", JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      localStorage.removeItem("userInfo");
      return rejectWithValue(
        error.response?.data || { message: "Not authenticated" }
      );
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.post("/api/users/login", userData);
      localStorage.removeItem("userToken");
      localStorage.setItem("userInfo", JSON.stringify(response.data.user));
      return response.data.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message || "Login failed" }
      );
    }
  }
);

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.post("/api/users/register", userData);
      localStorage.removeItem("userToken");
      localStorage.setItem("userInfo", JSON.stringify(response.data.user));
      return response.data.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message || "Registration failed" }
      );
    }
  }
);

export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  try {
    await api.post("/api/users/logout");
  } catch {
    // Proceed with local state cleanup even if network call fails
  }
  localStorage.removeItem("userInfo");
  localStorage.removeItem("userToken");
});

export const logoutAllDevices = createAsyncThunk(
  "auth/logoutAllDevices",
  async () => {
    try {
      await api.post("/api/users/logout-all");
    } catch {
      // Proceed with local cleanup
    }
    localStorage.removeItem("userInfo");
    localStorage.removeItem("userToken");
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.authChecked = true;
      state.guestId = generateSecureGuestId();
      localStorage.removeItem("userInfo");
      localStorage.removeItem("userToken");
      localStorage.setItem("guestId", state.guestId);
    },
    generateNewGuestId: (state) => {
      state.guestId = generateSecureGuestId();
      localStorage.setItem("guestId", state.guestId);
    },
  },
  extraReducers: (builder) => {
    const clearSession = (state) => {
      state.user = null;
      state.loading = false;
      state.authChecked = true;
      state.guestId = generateSecureGuestId();
      localStorage.setItem("guestId", state.guestId);
    };

    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.authChecked = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.authChecked = true;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.authChecked = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Login failed";
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.authChecked = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Registration failed";
      })
      .addCase(logoutUser.fulfilled, clearSession)
      .addCase(logoutAllDevices.fulfilled, clearSession);
  },
});

export const { logout, generateNewGuestId } = authSlice.actions;
export default authSlice.reducer;
