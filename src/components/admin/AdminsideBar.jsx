import React from "react";
import {
  FaBoxOpen,
  FaClipboardList,
  FaSignOutAlt,
  FaStore,
  FaUser,
} from "react-icons/fa";
import { useDispatch } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { logoutUser } from "../../redux/slices/authSlice";
import { clearCart } from "../../redux/slices/cartSlice";

const AdminSideBar = ({ onNavigate }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(clearCart());
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "bg-white/15 text-white py-3 px-4 rounded-xl flex items-center space-x-3 font-semibold text-sm transition"
      : "text-gray-400 hover:text-white hover:bg-white/5 py-3 px-4 rounded-xl flex items-center space-x-3 text-sm transition";

  return (
    <div className="p-6 flex flex-col h-full">
      <div className="mb-8">
        <Link
          to="/admin"
          onClick={onNavigate}
          className="text-2xl font-bold tracking-tight text-white"
        >
          Rabbit
        </Link>
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500 mt-1">
          Admin Panel
        </p>
      </div>

      <nav className="flex flex-col space-y-1.5 flex-1">
        <NavLink to="/admin/users" onClick={onNavigate} className={navLinkClass}>
          <FaUser />
          <span>Users</span>
        </NavLink>
        <NavLink to="/admin/products" onClick={onNavigate} className={navLinkClass}>
          <FaBoxOpen />
          <span>Products</span>
        </NavLink>
        <NavLink to="/admin/orders" onClick={onNavigate} className={navLinkClass}>
          <FaClipboardList />
          <span>Orders</span>
        </NavLink>
        <NavLink to="/collections/all" onClick={onNavigate} className={navLinkClass}>
          <FaStore />
          <span>View Store</span>
        </NavLink>
      </nav>

      <div className="mt-8 pt-6 border-t border-gray-800">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center space-x-2 transition cursor-pointer"
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default AdminSideBar;
