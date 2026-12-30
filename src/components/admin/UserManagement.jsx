import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  AddUser,
  deleteUser,
  fetchUsers,
  updateUser,
} from "../../redux/slices/adminSlice";

const UserManagement = () => {
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);
  const { users, loading, error } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(AddUser(formData)).unwrap();
      toast.success("User created successfully");
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "customer",
      });
    } catch (err) {
      toast.error(err?.message || err || "Failed to add user");
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await dispatch(updateUser({ id: userId, role: newRole })).unwrap();
      toast.success("User role updated");
    } catch (err) {
      toast.error(err?.message || err || "Failed to update role");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await dispatch(deleteUser(userId)).unwrap();
      toast.success("User deleted");
    } catch (err) {
      toast.error(err?.message || err || "Failed to delete user");
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">User Management</h2>
      {loading && <p className="mb-4 text-gray-500">Loading...</p>}
      {error && (
        <p className="mb-4 text-red-500">
          Error: {typeof error === "string" ? error : error.message || "Request failed"}
        </p>
      )}

      {/* Add new user form */}
      <div className="p-5 sm:p-6 border border-gray-100 rounded-2xl shadow-xs mb-6 bg-white">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Add New User</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full p-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full p-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
            <input
              type="password"
              name="password"
              minLength={6}
              value={formData.password}
              onChange={handleChange}
              className="w-full p-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full p-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
            >
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-emerald-600 text-white py-2.5 px-6 rounded-xl font-semibold hover:bg-emerald-700 transition disabled:opacity-50 cursor-pointer"
            >
              Add User
            </button>
          </div>
        </form>
      </div>

      {/* User list */}
      <div className="bg-white border border-gray-100 shadow-xs rounded-2xl overflow-x-auto">
        <table className="min-w-full text-left text-gray-600 text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="py-3.5 px-4">Name</th>
              <th className="py-3.5 px-4">Email</th>
              <th className="py-3.5 px-4">Role</th>
              <th className="py-3.5 px-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => {
              const isSelf = u._id === currentUser?._id;
              return (
                <tr key={u._id} className="hover:bg-gray-50 transition">
                  <td className="p-4 font-semibold text-gray-900 whitespace-nowrap">
                    {u.name}
                  </td>
                  <td className="p-4 whitespace-nowrap">{u.email}</td>
                  <td className="p-4">
                    <select
                      value={u.role}
                      className="p-2 border border-gray-300 rounded-lg text-sm"
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                    >
                      <option value="customer">Customer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      disabled={isSelf}
                      title={isSelf ? "Cannot delete your own account" : undefined}
                      onClick={() => handleDeleteUser(u._id)}
                      className="bg-red-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;
