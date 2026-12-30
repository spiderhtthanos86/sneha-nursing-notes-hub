import React from "react";
import Myorders from "./Myorders";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logoutAllDevices, logoutUser } from "../redux/slices/authSlice";
import { clearCart } from "../redux/slices/cartSlice";

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(clearCart());
    navigate("/login");
  };

  const handleLogoutAll = async () => {
    await dispatch(logoutAllDevices());
    dispatch(clearCart());
    navigate("/login");
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Profile card */}
        <div className="w-full lg:w-80 shrink-0 bg-white border border-gray-100 shadow-sm rounded-2xl p-6 h-fit">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-full bg-gray-900 text-white flex items-center justify-center font-bold text-lg shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-gray-900 truncate">
                {user?.name}
              </h1>
              <p className="text-sm text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full bg-red-600 text-white py-2.5 rounded-xl font-semibold hover:bg-red-700 transition mb-2.5 cursor-pointer"
          >
            Logout
          </button>
          <button
            type="button"
            onClick={handleLogoutAll}
            className="w-full border border-gray-300 text-gray-700 py-2.5 rounded-xl font-medium hover:bg-gray-50 transition text-sm cursor-pointer"
          >
            Logout from all devices
          </button>
        </div>

        {/* Orders */}
        <div className="flex-1 min-w-0">
          <Myorders />
        </div>
      </div>
    </div>
  );
};

export default Profile;
