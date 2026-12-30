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

  if (loading) return <p className="text-center mt-6">Loading your order...</p>;
  if (error) return <p className="text-red-500 text-center mt-6">{error}</p>;

  const order = id ? currentOrder : orders?.[0];

  if (!order) {
    return (
      <div className="text-center mt-6">
        <p>No order found.</p>
        <button
          onClick={() => navigate("/")}
          className="mt-4 px-4 py-2 bg-black text-white rounded-lg"
        >
          Go Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Order Confirmed!</h1>

      {/* Order Summary */}
      <div className="border p-4 rounded-lg shadow-sm space-y-2">
        <p>
          <strong>Order ID:</strong> #{order._id}
        </p>
        <p>
          <strong>Payment Status:</strong> {order.isPaid ? "Paid" : "Pending"}
        </p>
        <p>
          <strong>Order Status:</strong> {order.status || "Processing"}
        </p>
        <p>
          <strong>Total:</strong> {formatPrice(order.totalPrice)}
        </p>
        <p>
          <strong>Payment Method:</strong>{" "}
          {order.paymentMethod?.toUpperCase() || "N/A"}
        </p>
      </div>

      {/* Shipping Details */}
      {order.shippingAddress && (
        <div className="border p-4 rounded-lg shadow-sm mt-6 space-y-1">
          <h2 className="text-xl font-semibold mb-2">Shipping Details</h2>
          {(order.shippingAddress.firstName || order.shippingAddress.lastName) && (
            <p>
              <strong>Recipient:</strong> {order.shippingAddress.firstName}{" "}
              {order.shippingAddress.lastName}
            </p>
          )}
          <p>
            <strong>Address:</strong> {order.shippingAddress.address}
          </p>
          <p>
            <strong>City:</strong> {order.shippingAddress.city}
          </p>
          <p>
            <strong>Postal Code:</strong> {order.shippingAddress.postalCode}
          </p>
          <p>
            <strong>Country:</strong> {order.shippingAddress.country}
          </p>
          {order.shippingAddress.phone && (
            <p>
              <strong>Phone:</strong> {order.shippingAddress.phone}
            </p>
          )}
        </div>
      )}

      {/* Order Items */}
      <h2 className="text-xl font-semibold mt-6">Items</h2>
      <ul className="mt-2 space-y-2">
        {order.orderItems?.map((item, index) => (
          <li
            key={`${item.productId}-${item.size || ""}-${item.color || ""}-${index}`}
            className="flex justify-between border-b pb-2"
          >
            <span>
              {item.name}
              {(item.size || item.color) &&
                ` (${[item.size, item.color].filter(Boolean).join(", ")})`}{" "}
              × {item.quantity}
            </span>
            <span>{formatPrice(Number(item.price) * Number(item.quantity))}</span>
          </li>
        ))}
      </ul>

      <div className="flex gap-3 mt-6">
        <button
          onClick={() => navigate("/my-orders")}
          className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
        >
          View All Orders
        </button>
        <button
          onClick={() => navigate("/")}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};

export default OrderConfirmation;
