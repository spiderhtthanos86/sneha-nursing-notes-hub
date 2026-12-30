import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  HiOutlineUser,
  HiOutlineShoppingBag,
  HiBars3BottomRight,
  HiMiniXMark,
} from "react-icons/hi2";
import Searchbar from "./searchbar";
import CartDrawer from "../layout/cartdrower";
import { useSelector } from "react-redux";

const Navbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const { cart } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const cartItemCount =
    cart?.products?.reduce((total, product) => total + product.quantity, 0) || 0;

  const toggleNavDrawer = () => setNavDrawerOpen((prev) => !prev);
  const toggleCartDrawer = () => setDrawerOpen((prev) => !prev);

  useEffect(() => {
    if (!navDrawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setNavDrawerOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [navDrawerOpen]);

  const navLinks = [
    { label: "Men", to: "/collections/all?gender=Men" },
    { label: "Women", to: "/collections/all?gender=Women" },
    { label: "Top Wear", to: "/collections/all?category=Top Wear" },
    { label: "Bottom Wear", to: "/collections/all?category=Bottom Wear" },
  ];

  const mobileNavPortal =
    typeof document !== "undefined"
      ? createPortal(
          <>
            {/* Mobile navigation overlay */}
            {navDrawerOpen && (
              <div
                className="fixed inset-0 z-50 bg-black/45 md:hidden"
                onClick={toggleNavDrawer}
              />
            )}

            {/* Mobile navigation drawer */}
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              aria-hidden={!navDrawerOpen}
              className={`fixed inset-y-0 left-0 w-[82%] max-w-xs h-dvh bg-white shadow-2xl transform transition-transform duration-300 ease-out z-[60] flex flex-col md:hidden ${
                navDrawerOpen
                  ? "translate-x-0 visible pointer-events-auto"
                  : "-translate-x-full invisible pointer-events-none"
              }`}
            >
              <div className="flex items-center justify-between px-5 h-16 border-b border-gray-100 shrink-0">
                <span className="text-xl font-bold tracking-tight text-gray-900">
                  Rabbit
                </span>
                <button
                  type="button"
                  onClick={toggleNavDrawer}
                  className="p-2 rounded-full hover:bg-gray-100 cursor-pointer"
                  aria-label="Close menu"
                >
                  <HiMiniXMark className="h-6 w-6 text-gray-600" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-5 py-6 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3 px-2">
                  Shop
                </p>
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={toggleNavDrawer}
                    className="block px-3 py-3 rounded-xl text-base font-medium text-gray-800 hover:bg-gray-100 active:bg-gray-200 transition"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to="/collections/all"
                  onClick={toggleNavDrawer}
                  className="block px-3 py-3 rounded-xl text-base font-medium text-gray-800 hover:bg-gray-100 transition"
                >
                  All Products
                </Link>

                <div className="border-t border-gray-100 my-4 pt-4 space-y-1">
                  <Link
                    to="/profile"
                    onClick={toggleNavDrawer}
                    className="block px-3 py-3 rounded-xl text-base font-medium text-gray-700 hover:bg-gray-100 transition"
                  >
                    My Account
                  </Link>
                  <Link
                    to="/my-orders"
                    onClick={toggleNavDrawer}
                    className="block px-3 py-3 rounded-xl text-base font-medium text-gray-700 hover:bg-gray-100 transition"
                  >
                    My Orders
                  </Link>
                  {user && user.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={toggleNavDrawer}
                      className="block px-3 py-3 rounded-xl text-base font-semibold text-white bg-gray-900 text-center mt-3"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                </div>
              </nav>
            </div>
          </>,
          document.body
        )
      : null;

  return (
    <>
      <nav className="container mx-auto flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        {/* Left logo */}
        <Link
          to="/"
          className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 shrink-0"
        >
          Rabbit
        </Link>

        {/* Center links (laptop/desktop) */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="text-gray-600 hover:text-gray-900 text-xs lg:text-sm font-semibold uppercase tracking-wider transition whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
          {user && user.role === "admin" && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center bg-gray-900 hover:bg-black px-3 py-1.5 rounded-full text-xs font-semibold text-white transition mr-1"
            >
              Admin
            </Link>
          )}

          <Link
            to="/profile"
            className="p-2 rounded-full hover:bg-gray-100 transition"
            aria-label="Profile"
          >
            <HiOutlineUser className="h-5 w-5 sm:h-6 sm:w-6 text-gray-700" />
          </Link>

          <button
            type="button"
            onClick={toggleCartDrawer}
            className="relative p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
            aria-label="Open cart"
          >
            <HiOutlineShoppingBag className="h-5 w-5 sm:h-6 sm:w-6 text-gray-700" />
            {cartItemCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-red-600 text-white text-[10px] font-bold rounded-full px-1 leading-none">
                {cartItemCount}
              </span>
            )}
          </button>

          <Searchbar />

          <button
            type="button"
            onClick={toggleNavDrawer}
            className="md:hidden p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
            aria-label="Open menu"
          >
            <HiBars3BottomRight className="h-6 w-6 text-gray-800" />
          </button>
        </div>
      </nav>

      <CartDrawer drawerOpen={drawerOpen} toggleCartDrawer={toggleCartDrawer} />
      {mobileNavPortal}
    </>
  );
};

export default Navbar;
