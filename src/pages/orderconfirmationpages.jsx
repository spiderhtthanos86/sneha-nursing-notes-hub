import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getMyOrders, getOrderById } from "../redux/slices/orderSlice";
import { useNavigate, useParams } from "react-router-dom";
import { formatPrice } from "../utils/currency";

const OrderConfirmation = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { orders, currentOrder, loading, error } = useSelector(
    (state) => state.orders
  );

  useEffect(() => {
    if (id) {
      dispatch(getOrderById(id));
    } else {
      dispatch(getMyOrders());
    }
  }, [dispatch, id]);

  if (loading) return <p className="text-center py-12 text-gray-500">Loading your order...</p>;
  if (error) return <p className="text-red-500 text-center py-12">{error}</p>;

  const order = id ? currentOrder : orders?.[0];

  if (!order) {
    return (
      <div className="text-center py-14 px-4">
        <p className="text-gray-600 mb-4">No order found.</p>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="px-6 py-2.5 bg-gray-900 text-white rounded-full font-semibold"
        >
          Go Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl font-bold">
            ✓
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Order Confirmed!
          </h1>
          <p className="text-sm text-gray-500 mt-1 break-all">
            Order ID: #{order._id}
          </p>
        </div>

        {/* Summary */}
        <div className="bg-gray-50 p-4 sm:p-5 rounded-xl space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Payment Method</span>
            <span className="font-semibold text-gray-900">
              {order.paymentMethod?.toUpperCase() || "N/A"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Payment Status</span>
            <span className="font-semibold text-gray-900">
              {order.isPaid ? "Paid" : "Pending"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Order Status</span>
            <span className="font-semibold text-gray-900">
              {order.status || "Processing"}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-gray-200 text-base">
            <span className="font-bold text-gray-900">Total</span>
            <span className="font-bold text-gray-900">
              {formatPrice(order.totalPrice)}
            </span>
          </div>
        </div>

        {/* Shipping */}
        {order.shippingAddress && (
          <div className="mt-6 text-sm text-gray-700">
            <h2 className="text-base font-bold text-gray-900 mb-2">
              Shipping Details
            </h2>
            {(order.shippingAddress.firstName || order.shippingAddress.lastName) && (
              <p className="font-medium">
                {order.shippingAddress.firstName} {order.shippingAddress.lastName}
              </p>
            )}
            <p>{order.shippingAddress.address}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.postalCode}
            </p>
            <p>{order.shippingAddress.country}</p>
            {order.shippingAddress.phone && (
              <p className="mt-1">Phone: {order.shippingAddress.phone}</p>
            )}
          </div>
        )}

        {/* Items */}
        <h2 className="text-base font-bold text-gray-900 mt-6 mb-2">Items</h2>
        <ul className="divide-y divide-gray-100 text-sm">
          {order.orderItems?.map((item, index) => (
            <li
              key={`${item.productId}-${item.size || ""}-${item.color || ""}-${index}`}
              className="flex justify-between gap-3 py-2.5"
            >
              <span className="text-gray-700">
                {item.name}
                {(item.size || item.color) &&
                  ` (${[item.size, item.color].filter(Boolean).join(", ")})`}{" "}
                × {item.quantity}
              </span>
              <span className="font-semibold text-gray-900 shrink-0">
                {formatPrice(Number(item.price) * Number(item.quantity))}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col sm:flex-row gap-3 mt-8">
          <button
            type="button"
            onClick={() => navigate("/my-orders")}
            className="flex-1 px-4 py-3 bg-gray-900 text-white rounded-xl font-semibold hover:bg-black transition cursor-pointer"
          >
            View All Orders
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
