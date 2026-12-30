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

  if (loading) return <p className="p-6">Loading...</p>;
  if (error) return <p className="p-6 text-red-500">Error: {error}</p>;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      <h2 className="text-2xl md:text-3xl font-bold mb-6">Order Details</h2>

      {!currentOrder ? (
        <p>No order details found.</p>
      ) : (
        <div className="p-4 sm:p-6 rounded-lg border">
          {/* Order Info */}
          <div className="flex flex-col sm:flex-row justify-between mb-8">
            <div>
              <h3 className="text-lg md:text-xl font-semibold">
                Order ID: #{currentOrder._id}
              </h3>
              <p className="text-gray-600">
                {new Date(currentOrder.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex flex-col items-start sm:items-end mt-4 sm:mt-0 gap-2">
              <span
                className={`${
                  currentOrder.isPaid
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                } px-3 py-1 rounded-full text-sm font-medium`}
              >
                {currentOrder.isPaid ? "Paid" : "Payment Pending"}
              </span>
              <span
                className={`${
                  currentOrder.status === "Delivered"
                    ? "bg-green-100 text-green-700"
                    : currentOrder.status === "Cancelled"
                    ? "bg-red-100 text-red-700"
                    : "bg-yellow-100 text-yellow-700"
                } px-3 py-1 rounded-full text-sm font-medium`}
              >
                {currentOrder.status || "Processing"}
              </span>
            </div>
          </div>

          {/* Payment & Shipping Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h4 className="text-lg font-semibold mb-2">Payment Info</h4>
              <p>
                Payment Method:{" "}
                {currentOrder.paymentMethod?.toUpperCase() || "N/A"}
              </p>
              <p>Status: {currentOrder.isPaid ? "Paid" : "Unpaid"}</p>
              <p className="font-medium mt-1">
                Total: {formatPrice(currentOrder.totalPrice)}
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-2">Shipping Info</h4>
              <p>Shipping Method: {currentOrder.shippingMethod || "Standard"}</p>
              {currentOrder.shippingAddress && (
                <>
                  {(currentOrder.shippingAddress.firstName ||
                    currentOrder.shippingAddress.lastName) && (
                    <p>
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
                </>
              )}
            </div>
          </div>

          {/* Product List */}
          <div className="overflow-x-auto">
            <h4 className="text-lg font-semibold mb-4">Products</h4>
            <table className="min-w-full text-gray-600 mb-4 text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="py-2 px-4">Name</th>
                  <th className="py-2 px-4">Variant</th>
                  <th className="py-2 px-4">Unit Price</th>
                  <th className="py-2 px-4">Quantity</th>
                  <th className="py-2 px-4">Total</th>
                </tr>
              </thead>
              <tbody>
                {currentOrder.orderItems?.map((item, idx) => (
                  <tr
                    key={`${item.productId}-${item.size || ""}-${item.color || ""}-${idx}`}
                    className="border-b"
                  >
                    <td className="py-2 px-4 flex items-center">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded-lg mr-4"
                      />
                      <Link
                        to={`/product/${item.productId}`}
                        className="text-blue-500 hover:underline"
                      >
                        {item.name}
                      </Link>
                    </td>
                    <td className="py-2 px-4">
                      {[item.size, item.color].filter(Boolean).join(" / ") || "N/A"}
                    </td>
                    <td className="py-2 px-4">{formatPrice(item.price)}</td>
                    <td className="py-2 px-4">{item.quantity}</td>
                    <td className="py-2 px-4">
                      {formatPrice(Number(item.price) * Number(item.quantity))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Link to="/my-orders" className="text-blue-500 hover:underline">
            Back to my orders
          </Link>
        </div>
      )}
    </div>
  );
};

export default OrderdetailsPage;
