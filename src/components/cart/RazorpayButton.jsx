import React, { useState } from "react";
import api from "../../utils/api";

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

let razorpayLoadPromise = null;

const loadRazorpayScript = () => {
  if (typeof window !== "undefined" && window.Razorpay) {
    return Promise.resolve(true);
  }
  if (razorpayLoadPromise) {
    return razorpayLoadPromise;
  }

  razorpayLoadPromise = new Promise((resolve) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayLoadPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayLoadPromise;
};

const RazorpayButton = ({
  orderId,
  user,
  phone,
  disabled,
  onSuccess,
  onError,
}) => {
  const [processing, setProcessing] = useState(false);

  const handlePay = async () => {
    if (!orderId) {
      onError?.("Order not initialized");
      return;
    }

    setProcessing(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        onError?.("Failed to load Razorpay Checkout. Please check your internet connection.");
        return;
      }

      // Create (or reuse) server-authoritative Razorpay order bound to this orderId
      const { data } = await api.post(`/api/orders/${orderId}/razorpay-order`);
      const { razorpayOrderId, amount, currency, keyId } = data;

      const options = {
        key: keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: "Rabbit",
        description: `Order #${orderId}`,
        order_id: razorpayOrderId,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: phone || "",
        },
        theme: {
          color: "#000000",
        },
        handler: async (response) => {
          try {
            await onSuccess?.({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (failure) => {
        setProcessing(false);
        onError?.(failure?.error?.description || "Payment failed. Please try again.");
      });
      rzp.open();
    } catch (error) {
      setProcessing(false);
      onError?.(
        error.response?.data?.message ||
          error.message ||
          "Could not start Razorpay payment"
      );
    }
  };

  return (
    <button
      type="button"
      onClick={handlePay}
      disabled={disabled || processing}
      className="w-full bg-black text-white py-3 rounded hover:bg-gray-800 transition disabled:opacity-50 cursor-pointer"
    >
      {processing ? "Opening Razorpay..." : "Pay with Razorpay (UPI / Cards / NetBanking)"}
    </button>
  );
};

export default RazorpayButton;
