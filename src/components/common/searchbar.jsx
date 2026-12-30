import React, { useState } from "react";
import { HiMagnifyingGlass, HiMiniXMark } from "react-icons/hi2";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  fetchProductsByFilters,
  setFilters,
} from "../../redux/slices/productSlice";

const Searchbar = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSearchToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    dispatch(setFilters({ search: trimmed }));
    dispatch(fetchProductsByFilters({ search: trimmed }));
    navigate(`/collections/all?search=${encodeURIComponent(trimmed)}`);
    setIsOpen(false);
  };

  return (
    <div
      className={`flex items-center justify-center transition-all duration-200 ${
        isOpen
          ? "fixed inset-x-0 top-0 h-20 bg-white/98 backdrop-blur-md shadow-md z-50 px-4 sm:px-8"
          : "w-auto"
      }`}
    >
      {isOpen ? (
        <form
          onSubmit={handleSearch}
          className="relative flex items-center justify-center w-full max-w-2xl mx-auto gap-2"
        >
          <div className="relative flex-1">
            <input
              type="text"
              autoFocus
              placeholder="Search shirts, jackets, dresses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-gray-100 px-4 py-2.5 pr-12 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-900 w-full text-sm sm:text-base placeholder:text-gray-500"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900 p-1"
            >
              <HiMagnifyingGlass className="h-5 w-5" />
            </button>
          </div>
          <button
            type="button"
            aria-label="Close search"
            className="p-2 rounded-full hover:bg-gray-100 text-gray-600 hover:text-gray-900 shrink-0"
            onClick={handleSearchToggle}
          >
            <HiMiniXMark className="h-6 w-6" />
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={handleSearchToggle}
          aria-label="Open search"
          className="p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
        >
          <HiMagnifyingGlass className="h-5 w-5 sm:h-6 sm:w-6 text-gray-700" />
        </button>
      )}
    </div>
  );
};

export default Searchbar;
