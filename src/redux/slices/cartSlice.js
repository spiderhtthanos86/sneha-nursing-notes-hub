import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";

const loadCartFromStorage = () => {
  try {
    const storedCart = localStorage.getItem("cart");
    return storedCart ? JSON.parse(storedCart) : { products: [] };
  } catch {
    return { products: [] };
  }
};

const saveCartToStorage = (cart) => {
  localStorage.setItem("cart", JSON.stringify(cart));
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message ||
  error.message ||
  fallback ||
  "Something went wrong";

export const FetchCart = createAsyncThunk(
  "cart/fetchCart",
  async ({ guestId }, { rejectWithValue }) => {
    try {
      const response = await api.get("/api/cart", { params: { guestId } });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message: getErrorMessage(error, "Failed to fetch cart"),
      });
    }
  }
);

export const addtoCart = createAsyncThunk(
  "cart/addToCart",
  async ({ productId, quantity, size, color, guestId }, { rejectWithValue }) => {
    try {
      const response = await api.post("/api/cart", {
        productId,
        quantity: Number(quantity) || 1,
        size,
        color,
        guestId,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message: getErrorMessage(error, "Failed to add to cart"),
      });
    }
  }
);

export const updateCartItemQuantity = createAsyncThunk(
  "cart/updateCartItemQuantity",
  async ({ productId, quantity, guestId, size, color }, { rejectWithValue }) => {
    try {
      const response = await api.put("/api/cart", {
        productId,
        quantity,
        size,
        color,
        guestId,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message: getErrorMessage(error, "Failed to update item quantity"),
      });
    }
  }
);

export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async ({ productId, guestId, size, color }, { rejectWithValue }) => {
    try {
      const response = await api.delete("/api/cart", {
        data: { productId, guestId, size, color },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message: getErrorMessage(error, "Failed to remove item"),
      });
    }
  }
);

export const mergeCart = createAsyncThunk(
  "cart/mergeCart",
  async ({ guestId }, { rejectWithValue }) => {
    try {
      const response = await api.post("/api/cart/merge", { guestId });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message: getErrorMessage(error, "Failed to merge cart"),
      });
    }
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    cart: loadCartFromStorage(),
    loading: false,
    error: null,
  },
  reducers: {
    clearCart: (state) => {
      state.cart = { products: [] };
      localStorage.removeItem("cart");
    },
  },
  extraReducers: (builder) => {
    const setPending = (state) => {
      state.loading = true;
      state.error = null;
    };
    const setFulfilled = (state, action) => {
      state.loading = false;
      state.cart = action.payload;
      saveCartToStorage(action.payload);
    };
    const setRejected = (state, action, fallbackMsg) => {
      state.loading = false;
      state.error =
        action.payload?.message || action.error?.message || fallbackMsg;
    };

    builder
      .addCase(FetchCart.pending, setPending)
      .addCase(FetchCart.fulfilled, setFulfilled)
      .addCase(FetchCart.rejected, (state, action) =>
        setRejected(state, action, "Failed to fetch cart")
      )
      .addCase(addtoCart.pending, setPending)
      .addCase(addtoCart.fulfilled, setFulfilled)
      .addCase(addtoCart.rejected, (state, action) =>
        setRejected(state, action, "Failed to add to cart")
      )
      .addCase(updateCartItemQuantity.pending, setPending)
      .addCase(updateCartItemQuantity.fulfilled, setFulfilled)
      .addCase(updateCartItemQuantity.rejected, (state, action) =>
        setRejected(state, action, "Failed to update item quantity")
      )
      .addCase(removeFromCart.pending, setPending)
      .addCase(removeFromCart.fulfilled, setFulfilled)
      .addCase(removeFromCart.rejected, (state, action) =>
        setRejected(state, action, "Failed to remove item")
      )
      .addCase(mergeCart.pending, setPending)
      .addCase(mergeCart.fulfilled, setFulfilled)
      .addCase(mergeCart.rejected, (state, action) =>
        setRejected(state, action, "Failed to merge cart")
      );
  },
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
