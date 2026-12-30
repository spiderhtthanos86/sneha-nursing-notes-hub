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
    <footer className="bg-gray-950 text-gray-300 mt-12">
      <div className="container mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 px-5 sm:px-6 lg:px-8 py-14">
        {/* Newsletter */}
        <div>
          <h3 className="text-lg font-bold text-white mb-3">Newsletter</h3>
          <p className="text-sm text-gray-400 mb-4 leading-relaxed">
            Be the first to hear about new drops, seasonal sales, and exclusive
            offers.
          </p>
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
            <input
              className="p-3 flex-1 min-w-0 text-sm bg-gray-900 text-white border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white placeholder:text-gray-500"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
            <button
              type="submit"
              disabled={subscribing}
              className="bg-white text-gray-950 px-5 py-3 text-sm font-semibold rounded-lg hover:bg-gray-200 transition disabled:opacity-50 shrink-0 cursor-pointer"
            >
              {subscribing ? "..." : "Subscribe"}
            </button>
          </form>
        </div>

        {/* Shop links */}
        <div>
          <h3 className="text-base font-bold text-white uppercase tracking-wider mb-4">
            Shop
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link
                to="/collections/all?gender=Men&category=Top Wear"
                className="hover:text-white transition"
              >
                Men&apos;s Top Wear
              </Link>
            </li>
            <li>
              <Link
                to="/collections/all?gender=Women&category=Top Wear"
                className="hover:text-white transition"
              >
                Women&apos;s Top Wear
              </Link>
            </li>
            <li>
              <Link
                to="/collections/all?gender=Men&category=Bottom Wear"
                className="hover:text-white transition"
              >
                Men&apos;s Bottom Wear
              </Link>
            </li>
            <li>
              <Link
                to="/collections/all?gender=Women&category=Bottom Wear"
                className="hover:text-white transition"
              >
                Women&apos;s Bottom Wear
              </Link>
            </li>
          </ul>
        </div>

        {/* Support links */}
        <div>
          <h3 className="text-base font-bold text-white uppercase tracking-wider mb-4">
            Support
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/my-orders" className="hover:text-white transition">
                My Orders
              </Link>
            </li>
            <li>
              <Link to="/profile" className="hover:text-white transition">
                Account
              </Link>
            </li>
            <li>
              <Link to="/collections/all" className="hover:text-white transition">
                All Products
              </Link>
            </li>
          </ul>
        </div>

        {/* Follow us */}
        <div>
          <h3 className="text-base font-bold text-white uppercase tracking-wider mb-4">
            Follow Us
          </h3>
          <div className="flex items-center space-x-3 mb-6">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="p-2.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white transition"
            >
              <TbBrandMeta className="h-5 w-5" />
            </a>
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="p-2.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white transition"
            >
              <IoLogoInstagram className="h-5 w-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
              className="p-2.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white transition"
            >
              <RiTwitterLine className="h-4 w-4" />
            </a>
          </div>
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">
            Call Us
          </p>
          <p className="text-sm text-white font-medium flex items-center">
            <FiPhoneCall className="inline-block mr-2" />
            0123-546-767
          </p>
        </div>
      </div>

      <div className="border-t border-gray-800 py-5 px-4">
        <p className="text-gray-500 text-xs sm:text-sm text-center">
          &copy; {new Date().getFullYear()} Rabbit. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
