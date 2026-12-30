import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import register1 from "../assets/register.webp";
import { registerUser } from "../redux/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { mergeCart } from "../redux/slices/cartSlice";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, guestId, loading, error } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);

  const redirect = new URLSearchParams(location.search).get("redirect") || "/";
  const isCheckoutRedirect = redirect.includes("checkout");
  const mergeHandledRef = useRef(false);

  useEffect(() => {
    if (!user || mergeHandledRef.current) return;
    mergeHandledRef.current = true;

    if (cart?.products?.length > 0 && guestId) {
      dispatch(mergeCart({ guestId })).finally(() => {
        navigate(isCheckoutRedirect ? "/checkout" : "/");
      });
    } else {
      navigate(isCheckoutRedirect ? "/checkout" : "/");
    }
  }, [user, guestId, cart, navigate, isCheckoutRedirect, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(registerUser({ name, email, password }));
  };

  return (
    <div className="min-h-[80vh] flex flex-col md:flex-row bg-gray-50/60">
      <div className="w-full md:w-1/2 flex flex-col justify-center items-center px-4 py-10 sm:p-10 lg:p-14">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm"
        >
          <div className="flex justify-center mb-4">
            <span className="text-xl font-bold tracking-tight text-gray-900">
              Rabbit
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-2">
            Create an account
          </h2>
          <p className="text-center text-sm text-gray-500 mb-6">
            Enter your details below to get started
          </p>
          {error && (
            <p className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
              {error}
            </p>
          )}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-800 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-3 border border-gray-300 rounded-xl text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-gray-900"
              placeholder="Enter your name"
              minLength={2}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-800 mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-3 border border-gray-300 rounded-xl text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-gray-900"
              placeholder="Enter your email"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-800 mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-3 border border-gray-300 rounded-xl text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-gray-900"
              placeholder="Min. 6 characters"
              minLength={6}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gray-900 text-white py-3.5 rounded-xl font-semibold hover:bg-black active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link
              to={`/login?redirect=${encodeURIComponent(redirect)}`}
              className="text-gray-900 font-semibold underline underline-offset-2"
            >
              Sign In
            </Link>
          </p>
        </form>
      </div>
      <div className="hidden md:block md:w-1/2 bg-gray-900">
        <img
          src={register1}
          alt="Create an account"
          className="h-full max-h-[780px] w-full object-cover"
        />
      </div>
    </div>
  );
};

export default Register;
