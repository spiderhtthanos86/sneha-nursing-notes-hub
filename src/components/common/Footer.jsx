import React, { useState } from "react";
import { Link } from "react-router-dom";
import { IoLogoInstagram } from "react-icons/io";
import { RiTwitterLine } from "react-icons/ri";
import { TbBrandMeta } from "react-icons/tb";
import { FiPhoneCall } from "react-icons/fi";
import { toast } from "sonner";
import api from "../../utils/api";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubscribing(true);
    try {
      const { data } = await api.post("/api/subscribe", { email: email.trim() });
      toast.success(data.message || "Subscribed to the newsletter!");
      setEmail("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Subscription failed");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="border-t py-12">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 px-4 lg:px-0">
        {/* Newsletter */}
        <div>
          <h3 className="text-lg text-gray-800 mb-4">Newsletter</h3>
          <p className="text-gray-500 mb-4">
            Be the first to hear about new products, exclusive events, and online
            offers.
          </p>
          <p className="font-medium text-sm text-gray-600 mb-6">
            Sign up and get updates on seasonal launches.
          </p>
          <form onSubmit={handleSubscribe} className="flex">
            <input
              className="p-3 w-full text-sm border-t border-l border-b border-gray-300 rounded-l-md focus:outline-none focus:ring-gray-500 transition-all"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
            <button
              type="submit"
              disabled={subscribing}
              className="bg-black text-white px-6 py-3 text-sm rounded-r-md hover:bg-gray-800 transition-all disabled:opacity-50"
            >
              {subscribing ? "..." : "Subscribe"}
            </button>
          </form>
        </div>

        {/* Shop links */}
        <div>
          <h3 className="text-lg text-gray-800 mb-4">Shop</h3>
          <ul className="space-y-2 text-gray-600">
            <li>
              <Link
                to="/collections/all?gender=Men&category=Top Wear"
                className="hover:text-gray-500 transition-colors"
              >
                Men&apos;s Top Wear
              </Link>
            </li>
            <li>
              <Link
                to="/collections/all?gender=Women&category=Top Wear"
                className="hover:text-gray-500 transition-colors"
              >
                Women&apos;s Top Wear
              </Link>
            </li>
            <li>
              <Link
                to="/collections/all?gender=Men&category=Bottom Wear"
                className="hover:text-gray-500 transition-colors"
              >
                Men&apos;s Bottom Wear
              </Link>
            </li>
            <li>
              <Link
                to="/collections/all?gender=Women&category=Bottom Wear"
                className="hover:text-gray-500 transition-colors"
              >
                Women&apos;s Bottom Wear
              </Link>
            </li>
          </ul>
        </div>

        {/* Support links */}
        <div>
          <h3 className="text-lg text-gray-800 mb-4">Support</h3>
          <ul className="space-y-2 text-gray-600">
            <li>
              <Link
                to="/my-orders"
                className="hover:text-gray-500 transition-colors"
              >
                My Orders
              </Link>
            </li>
            <li>
              <Link
                to="/profile"
                className="hover:text-gray-500 transition-colors"
              >
                Account
              </Link>
            </li>
            <li>
              <Link
                to="/collections/all"
                className="hover:text-gray-500 transition-colors"
              >
                All Products
              </Link>
            </li>
          </ul>
        </div>

        {/* Follow us */}
        <div>
          <h3 className="text-lg text-gray-800 mb-4">Follow Us</h3>
          <div className="flex items-center space-x-4 mb-6">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="hover:text-gray-500"
            >
              <TbBrandMeta className="h-5 w-5" />
            </a>
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="hover:text-gray-500"
            >
              <IoLogoInstagram className="h-5 w-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
              className="hover:text-gray-500"
            >
              <RiTwitterLine className="h-4 w-4" />
            </a>
          </div>
          <p className="text-gray-500">Call Us</p>
          <p>
            <FiPhoneCall className="inline-block mr-2" />
            0123-546-767
          </p>
        </div>
      </div>

      <div className="container mx-auto mt-12 px-4 lg:px-0 border-t border-gray-200 pt-6">
        <p className="text-gray-500 text-sm tracking-tighter text-center">
          &copy; {new Date().getFullYear()} Rabbit. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
