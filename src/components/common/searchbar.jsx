import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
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

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    dispatch(setFilters({ search: trimmed }));
    dispatch(fetchProductsByFilters({ search: trimmed }));
    navigate(`/collections/all?search=${encodeURIComponent(trimmed)}`);
    setIsOpen(false);
  };

  const searchOverlay =
    isOpen && typeof document !== "undefined"
      ? createPortal(
          <>
            <div
              className="fixed inset-0 z-50 bg-black/30"
              onClick={() => setIsOpen(false)}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Search products"
              className="fixed inset-x-0 top-0 min-h-[97px] sm:min-h-[101px] bg-white shadow-lg border-b border-gray-200 z-[60] flex items-center px-4 sm:px-8"
            >
              <form
                onSubmit={handleSearch}
                className="relative flex items-center justify-center w-full max-w-2xl mx-auto gap-2"
              >
                <div className="relative flex-1 min-w-0">
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search shirts, jackets, dresses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-gray-100 px-4 py-3 pr-12 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-900 w-full text-sm sm:text-base placeholder:text-gray-500"
                  />
                  <button
                    type="submit"
                    aria-label="Submit search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900 p-1 cursor-pointer"
                  >
                    <HiMagnifyingGlass className="h-5 w-5" />
                  </button>
                </div>
                <button
                  type="button"
                  aria-label="Close search"
                  className="p-2 rounded-full hover:bg-gray-100 text-gray-600 hover:text-gray-900 shrink-0 cursor-pointer"
                  onClick={handleSearchToggle}
                >
                  <HiMiniXMark className="h-6 w-6" />
                </button>
              </form>
            </div>
          </>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={handleSearchToggle}
        aria-label="Open search"
        className="p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
      >
        <HiMagnifyingGlass className="h-5 w-5 sm:h-6 sm:w-6 text-gray-700" />
      </button>
      {searchOverlay}
    </>
  );
};

export default Searchbar;
