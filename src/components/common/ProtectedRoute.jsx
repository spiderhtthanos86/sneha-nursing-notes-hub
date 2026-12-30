import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, role }) => {
  const { user, authChecked } = useSelector((state) => state.auth);

  // Wait for backend session/role verification before deciding access
  if (!authChecked) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] text-gray-600">
        Verifying session...
      </div>
    );
  }

  if (!user || (role && user.role !== role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
