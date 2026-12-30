import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { fetchAdminProducts } from "../redux/slices/adminProductSlice";
import { fetchAllOrders } from "../redux/slices/adminOrderSlice";
import { formatPrice } from "../utils/currency";

const AdminHomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    products,
    loading: productsLoading,
    error: productsError,
  } = useSelector((state) => state.adminProducts);

  const {
    orders,
    totalOrders,
    totalSales,
    loading: ordersLoading,
    error: ordersError,
  } = useSelector((state) => state.adminOrders);

  useEffect(() => {
    dispatch(fetchAdminProducts());
    dispatch(fetchAllOrders());
  }, [dispatch]);

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
        Dashboard Overview
      </h1>

      {productsLoading || ordersLoading ? (
        <p className="text-gray-500">Loading stats...</p>
      ) : productsError ? (
        <p className="text-red-500">Error fetching products: {productsError}</p>
      ) : ordersError ? (
        <p className="text-red-500">Error fetching orders: {ordersError}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Revenue
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
              {formatPrice(totalSales)}
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Total Orders
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
              {totalOrders}
            </p>
            <Link
              to="/admin/orders"
              className="inline-block mt-3 text-sm font-semibold text-gray-900 underline underline-offset-4 hover:text-gray-600"
            >
              Manage Orders →
            </Link>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Total Products
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
              {products.length}
            </p>
            <Link
              to="/admin/products"
              className="inline-block mt-3 text-sm font-semibold text-gray-900 underline underline-offset-4 hover:text-gray-600"
            >
              Manage Products →
            </Link>
          </div>
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Orders</h2>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-x-auto">
          <table className="min-w-full text-left text-gray-600 text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="py-3.5 px-4">Order ID</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    onClick={() => navigate(`/order/${order._id}`)}
                    className="hover:bg-gray-50 cursor-pointer transition"
                  >
                    <td className="p-4 font-semibold text-gray-900 whitespace-nowrap">
                      #{order._id}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {order.user?.name || order.user?.email || "Unknown User"}
                    </td>
                    <td className="p-4 font-semibold text-gray-900 whitespace-nowrap">
                      {formatPrice(order.totalPrice)}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-gray-500">
                    No recent orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminHomePage;
