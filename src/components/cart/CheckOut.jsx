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

  if (loading) return <p className="text-center py-10">Loading cart...</p>;
  if (error) return <p className="text-center py-10 text-red-500">Error: {error}</p>;
  if (!orderCompleted && (!cart || !cart.products || cart.products.length === 0)) {
    return <p className="text-center py-10">Your cart is empty</p>;
  }

  const inputClass =
    "w-full px-3.5 py-3 border border-gray-300 rounded-xl text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white";

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 max-w-6xl">
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">
        Checkout
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        {/* Form section */}
        <div className="lg:col-span-7 bg-white border border-gray-100 rounded-2xl shadow-xs p-5 sm:p-8">
          <form onSubmit={handleCreateCheckout} className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-gray-900 mb-3">
                Contact Details
              </h3>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Email
              </label>
              <input
                type="email"
                value={user?.email || ""}
                className="w-full px-3.5 py-3 border border-gray-200 rounded-xl bg-gray-100 text-gray-600 text-sm sm:text-base"
                disabled
              />
            </div>

            <div className="pt-2">
              <h3 className="text-base font-bold text-gray-900 mb-3">
                Delivery Address
              </h3>
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    className={inputClass}
                    type="text"
                    placeholder="First Name"
                    value={shippingAddress.firstName}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, firstName: e.target.value })
                    }
                    required
                  />
                  <input
                    className={inputClass}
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
                  className={inputClass}
                  type="text"
                  placeholder="Street Address / Landmark"
                  value={shippingAddress.address}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, address: e.target.value })
                  }
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    className={inputClass}
                    type="text"
                    placeholder="City"
                    value={shippingAddress.city}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, city: e.target.value })
                    }
                    required
                  />
                  <input
                    className={inputClass}
                    type="text"
                    placeholder="Postal / PIN Code"
                    value={shippingAddress.postalCode}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, postalCode: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    className={inputClass}
                    type="text"
                    placeholder="Country"
                    value={shippingAddress.country}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, country: e.target.value })
                    }
                    required
                  />
                  <input
                    className={inputClass}
                    type="tel"
                    placeholder="Phone Number"
                    value={shippingAddress.phone}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, phone: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
            </div>

            {/* Payment Section: Razorpay + Cash on Delivery */}
            <div className="pt-4">
              {!checkoutId ? (
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gray-900 text-white py-3.5 rounded-xl font-bold hover:bg-black active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Creating order..." : "Continue to Payment"}
                </button>
              ) : (
                <div className="space-y-3 pt-2 border-t border-gray-100">
                  <h3 className="text-base font-bold text-gray-900 mb-2">
                    Choose Payment Method
                  </h3>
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
                    className="w-full bg-emerald-600 text-white py-3.5 rounded-xl font-bold hover:bg-emerald-700 active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "Processing..." : "Cash on Delivery"}
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-5 bg-gray-50 border border-gray-100 p-5 sm:p-7 rounded-2xl h-fit lg:sticky lg:top-28">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h3>
          <div className="divide-y divide-gray-200/70">
            {cart.products.map((product) => (
              <div
                key={`${product.productId}-${product.size || ""}-${product.color || ""}`}
                className="flex items-start justify-between gap-3 py-3.5"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-16 h-20 object-cover rounded-xl bg-white shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-gray-900 line-clamp-2">
                      {product.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {product.size || "N/A"} · {product.color || "N/A"} · Qty{" "}
                      {product.quantity}
                    </p>
                  </div>
                </div>
                <p className="font-bold text-sm text-gray-900 shrink-0">
                  {formatPrice(Number(product.price) * Number(product.quantity))}
                </p>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center text-lg font-extrabold text-gray-900 mt-4 pt-4 border-t border-gray-200">
            <span>Total</span>
            <span>{formatPrice(cart.totalPrice)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckOut;
