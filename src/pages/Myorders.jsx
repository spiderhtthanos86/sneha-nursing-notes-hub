import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getMyOrders } from "../redux/slices/orderSlice";
import { formatPrice } from "../utils/currency";

const Myorders = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { orders, loading, error } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(getMyOrders());
  }, [dispatch]);

  const handleRowClick = (orderId) => {
    navigate(`/order/${orderId}`);
  };

  if (loading) return <p className="p-4 text-gray-500">Loading orders...</p>;
  if (error) return <p className="p-4 text-red-500">Error: {error}</p>;

  return (
    <div className="w-full">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">
        My Orders
      </h2>

      {/* Mobile card list (Android) */}
      <div className="space-y-3 md:hidden">
        {orders.length > 0 ? (
          orders.map((order) => {
            const firstItem = order.orderItems?.[0];
            return (
              <button
                type="button"
                key={order._id}
                onClick={() => handleRowClick(order._id)}
                className="w-full text-left bg-white border border-gray-100 rounded-2xl shadow-xs p-4 flex items-center gap-3 active:bg-gray-50"
              >
                {firstItem?.image ? (
                  <img
                    src={firstItem.image}
                    alt={firstItem.name}
                    className="w-16 h-20 object-cover rounded-xl bg-gray-100 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-20 bg-gray-100 rounded-xl shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-500 truncate">
                    #{order._id}
                  </p>
                  <p className="text-base font-bold text-gray-900 mt-0.5">
                    {formatPrice(order.totalPrice)}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {order.orderItems?.length || 0} item(s) ·{" "}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        order.isPaid
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {order.isPaid ? "Paid" : "Pending"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-700">
                      {order.status || "Processing"}
                    </span>
                  </div>
                </div>
              </button>
            );
          })
        ) : (
          <p className="text-center py-8 text-gray-500 bg-white border border-gray-100 rounded-2xl">
            You have no orders yet.
          </p>
        )}
      </div>

      {/* Desktop table (laptop) */}
      <div className="hidden md:block bg-white border border-gray-100 shadow-xs rounded-2xl overflow-x-auto">
        <table className="min-w-full text-left text-gray-600 text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="py-3.5 px-4">Image</th>
              <th className="py-3.5 px-4">Order</th>
              <th className="py-3.5 px-4">Created</th>
              <th className="py-3.5 px-4">Shipping</th>
              <th className="py-3.5 px-4">Items</th>
              <th className="py-3.5 px-4">Total</th>
              <th className="py-3.5 px-4">Payment</th>
              <th className="py-3.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.length > 0 ? (
              orders.map((order) => {
                const firstItem = order.orderItems?.[0];
                return (
                  <tr
                    key={order._id}
                    onClick={() => handleRowClick(order._id)}
                    className="hover:bg-gray-50 cursor-pointer transition"
                  >
                    <td className="py-3 px-4">
                      {firstItem?.image ? (
                        <img
                          src={firstItem.image}
                          alt={firstItem.name}
                          className="w-11 h-12 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-11 h-12 bg-gray-100 rounded-lg" />
                      )}
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-900 whitespace-nowrap">
                      #{order._id}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      {order.shippingAddress
                        ? `${order.shippingAddress.city}, ${order.shippingAddress.country}`
                        : "N/A"}
                    </td>
                    <td className="py-3 px-4">
                      {order.orderItems?.length || 0}
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-900">
                      {formatPrice(order.totalPrice)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`${
                          order.isPaid
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        } px-2.5 py-1 rounded-full text-xs font-semibold`}
                      >
                        {order.isPaid ? "Paid" : "Pending"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                        {order.status || "Processing"}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={8}
                  className="py-8 px-4 text-center text-gray-500"
                >
                  You have no orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Myorders;
