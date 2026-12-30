import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { IoMdClose } from "react-icons/io";
import Cartcontent from "../cart/cartcontent";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { formatPrice } from "../../utils/currency";

const CartDrawer = ({ drawerOpen, toggleCartDrawer }) => {
  const navigate = useNavigate();
  const { user, guestId } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);
  const userId = user ? user._id : null;

  const itemCount =
    cart?.products?.reduce((total, item) => total + (Number(item.quantity) || 0), 0) || 0;

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e) => {
      if (e.key === "Escape") toggleCartDrawer();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen, toggleCartDrawer]);

  const handleCheckout = () => {
    toggleCartDrawer();
    if (!user) {
      navigate("/login?redirect=checkout");
    } else {
      navigate("/checkout");
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45"
          onClick={toggleCartDrawer}
        />
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        aria-hidden={!drawerOpen}
        className={`fixed inset-y-0 right-0 w-full max-w-[420px] h-dvh bg-white shadow-2xl transform transition-transform duration-300 ease-out flex flex-col z-[60] ${
          drawerOpen
            ? "translate-x-0 visible pointer-events-auto"
            : "translate-x-full invisible pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-gray-100 shrink-0">
          <h2 className="text-lg font-bold text-gray-900">
            Your Cart{" "}
            <span className="text-sm font-normal text-gray-500">
              ({itemCount})
            </span>
          </h2>
          <button
            type="button"
            onClick={toggleCartDrawer}
            className="p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
            aria-label="Close cart"
          >
            <IoMdClose className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-1 px-5 py-3 overflow-y-auto">
          {cart && cart?.products?.length > 0 ? (
            <Cartcontent cart={cart} userId={userId} guestId={guestId} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="text-gray-500 text-base mb-4">Your cart is empty.</p>
              <button
                type="button"
                onClick={() => {
                  toggleCartDrawer();
                  navigate("/collections/all");
                }}
                className="bg-gray-900 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-black transition cursor-pointer"
              >
                Explore Products
              </button>
            </div>
          )}
        </div>

        {/* Footer checkout CTA */}
        {cart && cart?.products?.length > 0 && (
          <div className="p-5 bg-white border-t border-gray-100 shrink-0">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-600">Subtotal</span>
              <span className="text-lg font-bold text-gray-900">
                {formatPrice(cart.totalPrice)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full bg-gray-900 text-white py-3.5 rounded-xl font-semibold hover:bg-black active:scale-[0.99] transition cursor-pointer"
            >
              Proceed to Checkout
            </button>
            <p className="text-xs text-gray-500 mt-2.5 text-center">
              Shipping and payment options calculated at checkout
            </p>
          </div>
        )}
      </div>
    </>,
    document.body
  );
};

export default CartDrawer;
