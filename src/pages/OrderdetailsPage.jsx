import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, Link } from "react-router-dom";
import { getOrderById } from "../redux/slices/orderSlice";
import { formatPrice } from "../utils/currency";

const OrderdetailsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { currentOrder, loading, error } = useSelector((state) => state.orders);

  useEffect(() => {
    if (id) {
      dispatch(getOrderById(id));
    }
  }, [dispatch, id]);

  if (loading) return <p className="p-8 text-center text-gray-500">Loading...</p>;
  if (error) return <p className="p-8 text-center text-red-500">Error: {error}</p>;

  return (
    <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
        Order Details
      </h2>

      {!currentOrder ? (
        <p className="text-gray-500">No order details found.</p>
      ) : (
        <div className="bg-white p-5 sm:p-8 rounded-2xl border border-gray-100 shadow-xs">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between gap-4 pb-6 mb-6 border-b border-gray-100">
            <div className="min-w-0">
              <h3 className="text-base sm:text-xl font-bold text-gray-900 break-all">
                Order #{currentOrder._id}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Placed on {new Date(currentOrder.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-2">
              <span
                className={`${
                  currentOrder.isPaid
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                } px-3 py-1 rounded-full text-xs font-semibold`}
              >
                {currentOrder.isPaid ? "Paid" : "Payment Pending"}
              </span>
              <span
                className={`${
                  currentOrder.status === "Delivered"
                    ? "bg-green-100 text-green-700"
                    : currentOrder.status === "Cancelled"
                    ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-amber-700"
                } px-3 py-1 rounded-full text-xs font-semibold`}
              >
                {currentOrder.status || "Processing"}
              </span>
            </div>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8 text-sm text-gray-700">
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-2">
                Payment Info
              </h4>
              <p>Method: {currentOrder.paymentMethod?.toUpperCase() || "N/A"}</p>
              <p>Status: {currentOrder.isPaid ? "Paid" : "Unpaid"}</p>
              <p className="font-bold text-gray-900 text-base mt-2">
                Total: {formatPrice(currentOrder.totalPrice)}
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-2">
                Shipping Info
              </h4>
              <p>Method: {currentOrder.shippingMethod || "Standard"}</p>
              {currentOrder.shippingAddress && (
                <div className="mt-1 space-y-0.5">
                  {(currentOrder.shippingAddress.firstName ||
                    currentOrder.shippingAddress.lastName) && (
                    <p className="font-medium">
                      {currentOrder.shippingAddress.firstName}{" "}
                      {currentOrder.shippingAddress.lastName}
                    </p>
                  )}
                  <p>{currentOrder.shippingAddress.address}</p>
                  <p>
                    {currentOrder.shippingAddress.city},{" "}
                    {currentOrder.shippingAddress.postalCode}
                  </p>
                  <p>{currentOrder.shippingAddress.country}</p>
                  {currentOrder.shippingAddress.phone && (
                    <p>Phone: {currentOrder.shippingAddress.phone}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Products */}
          <h4 className="text-base font-bold text-gray-900 mb-3">Products</h4>
          <div className="divide-y divide-gray-100 mb-6">
            {currentOrder.orderItems?.map((item, idx) => (
              <div
                key={`${item.productId}-${item.size || ""}-${item.color || ""}-${idx}`}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-16 object-cover rounded-xl bg-gray-100 shrink-0"
                  />
                  <div className="min-w-0">
                    <Link
                      to={`/product/${item.productId}`}
                      className="font-semibold text-sm text-gray-900 hover:underline line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {[item.size, item.color].filter(Boolean).join(" / ") || "Standard"}{" "}
                      · {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>
                </div>
                <p className="font-bold text-sm text-gray-900 shrink-0">
                  {formatPrice(Number(item.price) * Number(item.quantity))}
                </p>
              </div>
            ))}
          </div>

          <Link
            to="/my-orders"
            className="inline-block text-sm font-semibold text-gray-900 underline underline-offset-4 hover:text-gray-600"
          >
            ← Back to My Orders
          </Link>
        </div>
      )}
    </div>
  );
};

export default OrderdetailsPage;
