import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  deleteOrder,
  fetchAllOrders,
  updateOrderStatus,
} from "../../redux/slices/adminOrderSlice";
import { formatPrice } from "../../utils/currency";

const OrderManagement = () => {
  const dispatch = useDispatch();
  const { orders, loading, error } = useSelector((state) => state.adminOrders);

  useEffect(() => {
    dispatch(fetchAllOrders());
  }, [dispatch]);

  const handleStatusChange = async (orderId, status) => {
    const res = await dispatch(updateOrderStatus({ id: orderId, status }));
    if (updateOrderStatus.fulfilled.match(res)) {
      toast.success(`Order updated to ${status}`);
    } else {
      toast.error(res.payload?.message || "Failed to update order status");
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;
    const res = await dispatch(deleteOrder(orderId));
    if (deleteOrder.fulfilled.match(res)) {
      toast.success("Order deleted");
    } else {
      toast.error(res.payload?.message || "Failed to delete order");
    }
  };

  if (loading) return <p className="p-4 text-gray-500">Loading orders...</p>;
  if (error) return <p className="p-4 text-red-500">Error: {error}</p>;

  return (
    <div className="max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Management</h2>
      <div className="bg-white border border-gray-100 shadow-xs rounded-2xl overflow-x-auto">
        <table className="min-w-full text-left text-gray-600 text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="py-3.5 px-4">Order ID</th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Total</th>
              <th className="py-3.5 px-4">Payment</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.length > 0 ? (
              orders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50 transition">
                  <td className="py-4 px-4 font-semibold text-gray-900 whitespace-nowrap">
                    <Link
                      to={`/order/${order._id}`}
                      className="text-blue-600 hover:underline"
                    >
                      #{order._id}
                    </Link>
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    {order.user?.name || order.user?.email || "Unknown User"}
                  </td>
                  <td className="p-4 font-semibold text-gray-900 whitespace-nowrap">
                    {formatPrice(order.totalPrice)}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        order.isPaid
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {order.isPaid ? "Paid" : "Pending"}
                    </span>
                  </td>
                  <td className="p-4">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                      className="bg-white border border-gray-300 text-gray-900 text-xs sm:text-sm rounded-lg focus:ring-2 focus:ring-gray-900 block p-2"
                    >
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="p-4 flex gap-2 whitespace-nowrap">
                    {order.status !== "Delivered" && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order._id, "Delivered")}
                        className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                      >
                        Mark Delivered
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(order._id)}
                      className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderManagement;
