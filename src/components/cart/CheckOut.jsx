import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import RazorpayButton from "./RazorpayButton";
import { createCheckout } from "../../redux/slices/checkoutSlice";
import { clearCart } from "../../redux/slices/cartSlice";
import api from "../../utils/api";
import { formatPrice } from "../../utils/currency";

const CheckOut = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, loading, error } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const [checkoutId, setCheckoutId] = useState(null);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
    phone: "",
  });

  useEffect(() => {
    if (!orderCompleted && (!cart || !cart.products || cart.products.length === 0)) {
      navigate("/");
    }
  }, [cart, navigate, orderCompleted]);

  const handleCreateCheckout = async (e) => {
    e.preventDefault();
    if (!cart || !cart.products || cart.products.length === 0) return;

    setSubmitting(true);
    try {
      const res = await dispatch(
        createCheckout({
          checkoutItems: cart.products,
          shippingAddress,
          paymentMethod: "razorpay",
        })
      );

      if (createCheckout.fulfilled.match(res) && res.payload?._id) {
        setCheckoutId(res.payload._id);
        toast.success("Order created. Please choose a payment method.");
      } else {
        toast.error(res.payload?.message || "Failed to create order");
      }
    } catch (err) {
      toast.error(err.message || "Failed to create order");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRazorpaySuccess = async (paymentPayload) => {
    if (!checkoutId) {
      toast.error("Order not initialized");
      return;
    }

    try {
      await api.put(`/api/orders/${checkoutId}/pay`, paymentPayload);
      setOrderCompleted(true);
      dispatch(clearCart());
      toast.success("Payment verified and order confirmed!");
      navigate(`/order-confirmation/${checkoutId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Payment verification failed");
    }
  };

  const handleCODPayment = async () => {
    if (!checkoutId) {
      toast.error("Order not initialized");
      return;
    }

    setSubmitting(true);
    try {
      await api.put(`/api/orders/${checkoutId}/cod`, {});
      setOrderCompleted(true);
      dispatch(clearCart());
      toast.success("Order placed with Cash on Delivery!");
      navigate(`/order-confirmation/${checkoutId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to process COD payment");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-center py-8">Loading cart...</p>;
  if (error) return <p className="text-center py-8 text-red-500">Error: {error}</p>;
  if (!orderCompleted && (!cart || !cart.products || cart.products.length === 0)) {
    return <p className="text-center py-8">Your cart is empty</p>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto py-10 px-6 tracking-tighter">
      {/* Left Section */}
      <div className="bg-white rounded-lg p-6">
        <h2 className="text-2xl uppercase mb-6">Checkout</h2>
        <form onSubmit={handleCreateCheckout}>
          {/* Contact */}
          <h3 className="text-lg mb-4">Contact Details</h3>
          <div className="mb-4">
            <label className="block text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={user?.email || ""}
              className="w-full p-2 border rounded bg-gray-100"
              disabled
            />
          </div>

          {/* Delivery */}
          <h3 className="text-lg mb-4">Delivery</h3>
          <div className="mb-4 grid grid-cols-2 gap-4">
            <input
              className="w-full p-2 border rounded"
              type="text"
              placeholder="First Name"
              value={shippingAddress.firstName}
              onChange={(e) =>
                setShippingAddress({ ...shippingAddress, firstName: e.target.value })
              }
              required
            />
            <input
              className="w-full p-2 border rounded"
              type="text"
              placeholder="Last Name"
              value={shippingAddress.lastName}
              onChange={(e) =>
                setShippingAddress({ ...shippingAddress, lastName: e.target.value })
              }
              required
            />
          </div>

          <input
            className="w-full p-2 border rounded mb-4"
            type="text"
            placeholder="Street Address"
            value={shippingAddress.address}
            onChange={(e) =>
              setShippingAddress({ ...shippingAddress, address: e.target.value })
            }
            required
          />

          <div className="mb-4 grid grid-cols-2 gap-4">
            <input
              className="w-full p-2 border rounded"
              type="text"
              placeholder="City"
              value={shippingAddress.city}
              onChange={(e) =>
                setShippingAddress({ ...shippingAddress, city: e.target.value })
              }
              required
            />
            <input
              className="w-full p-2 border rounded"
              type="text"
              placeholder="Postal Code"
              value={shippingAddress.postalCode}
              onChange={(e) =>
                setShippingAddress({ ...shippingAddress, postalCode: e.target.value })
              }
              required
            />
          </div>

          <input
            className="w-full p-2 border rounded mb-4"
            type="text"
            placeholder="Country"
            value={shippingAddress.country}
            onChange={(e) =>
              setShippingAddress({ ...shippingAddress, country: e.target.value })
            }
            required
          />
          <input
            className="w-full p-2 border rounded mb-4"
            type="tel"
            placeholder="Phone"
            value={shippingAddress.phone}
            onChange={(e) =>
              setShippingAddress({ ...shippingAddress, phone: e.target.value })
            }
            required
          />

          {/* Payment Section: Razorpay + Cash on Delivery */}
          {!checkoutId ? (
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-black text-white py-3 rounded hover:bg-gray-800 transition disabled:opacity-50"
            >
              {submitting ? "Creating order..." : "Continue to Payment"}
            </button>
          ) : (
            <div className="space-y-3">
              <h3 className="text-lg mb-2">Choose Payment Method</h3>
              <RazorpayButton
                orderId={checkoutId}
                user={user}
                phone={shippingAddress.phone}
                disabled={submitting}
                onSuccess={handleRazorpaySuccess}
                onError={(msg) => toast.error(msg || "Razorpay payment failed")}
              />
              <button
                type="button"
                disabled={submitting}
                onClick={handleCODPayment}
                className="w-full bg-green-600 text-white py-3 rounded hover:bg-green-700 transition disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Processing..." : "Cash on Delivery"}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Right Section */}
      <div className="bg-gray-50 p-6 rounded-lg h-fit">
        <h3 className="text-lg font-medium mb-4">Order Summary</h3>
        <div className="space-y-4">
          {cart.products.map((product) => (
            <div
              key={`${product.productId}-${product.size || ""}-${product.color || ""}`}
              className="flex items-start justify-between border-b pb-3"
            >
              <div className="flex items-start">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-16 h-20 object-cover rounded mr-4"
                />
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-gray-500">
                    Size: {product.size || "N/A"}, Color: {product.color || "N/A"}
                  </p>
                  <p className="text-sm text-gray-500">Qty: {product.quantity}</p>
                </div>
              </div>
              <p className="font-medium">
                {formatPrice(Number(product.price) * Number(product.quantity))}
              </p>
            </div>
          ))}
        </div>
        <div className="flex justify-between items-center text-lg font-semibold mt-4 pt-2">
          <p>Total</p>
          <p>{formatPrice(cart.totalPrice)}</p>
        </div>
      </div>
    </div>
  );
};

export default CheckOut;
