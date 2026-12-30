import React from "react";
import { RiDeleteBin3Line } from "react-icons/ri";
import { useDispatch } from "react-redux";
import {
  removeFromCart,
  updateCartItemQuantity,
} from "../../redux/slices/cartSlice";
import { formatPrice } from "../../utils/currency";

const CartContent = ({ cart, userId, guestId }) => {
  const dispatch = useDispatch();

  const handleUpdateQuantity = (productId, delta, quantity, size, color) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1) {
      dispatch(
        updateCartItemQuantity({
          productId,
          quantity: newQuantity,
          guestId,
          userId,
          size,
          color,
        })
      );
    }
  };

  const handleRemoveFromCart = (productId, size, color) => {
    dispatch(
      removeFromCart({
        productId,
        guestId,
        userId,
        size,
        color,
      })
    );
  };

  return (
    <div className="divide-y divide-gray-100">
      {cart.products.map((product) => (
        <div
          key={`${product.productId}-${product.size || ""}-${product.color || ""}`}
          className="flex items-start justify-between gap-3 py-4"
        >
          <div className="flex items-start gap-3 min-w-0">
            <img
              src={product.image}
              alt={product.name}
              className="w-20 h-24 object-cover rounded-xl bg-gray-100 shrink-0"
            />
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-gray-900 line-clamp-2">
                {product.name}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Size: {product.size || "N/A"} · Color: {product.color || "N/A"}
              </p>
              <div className="inline-flex items-center border border-gray-300 rounded-lg mt-2.5 overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateQuantity(
                      product.productId,
                      -1,
                      product.quantity,
                      product.size,
                      product.color
                    )
                  }
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-base font-semibold cursor-pointer"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-medium">
                  {product.quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateQuantity(
                      product.productId,
                      1,
                      product.quantity,
                      product.size,
                      product.color
                    )
                  }
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-base font-semibold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>
          <div className="text-right shrink-0 flex flex-col items-end justify-between">
            <p className="font-bold text-sm text-gray-900">
              {formatPrice(Number(product.price) * Number(product.quantity))}
            </p>
            <button
              type="button"
              onClick={() =>
                handleRemoveFromCart(
                  product.productId,
                  product.size,
                  product.color
                )
              }
              className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition mt-4 cursor-pointer"
              aria-label={`Remove ${product.name} from cart`}
            >
              <RiDeleteBin3Line className="h-5 w-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CartContent;
