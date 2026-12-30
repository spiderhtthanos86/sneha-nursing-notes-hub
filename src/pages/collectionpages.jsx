import React, { useEffect, useRef, useState } from "react";
import { FaFilter } from "react-icons/fa";
import FilterSidebar from "../components/product/FilterSidebar";
import ProductGrid from "../components/product/productgrid";
import SortOptions from "../components/product/sortOptions";
import { useParams, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProductsByFilters } from "../redux/slices/productSlice";

const CollectionPages = () => {
  const { collection } = useParams();
  const [searchParams] = useSearchParams();
  const searchParamsString = searchParams.toString();
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector((state) => state.products);

  const sidebarRef = useRef(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const queryParams = Object.fromEntries(new URLSearchParams(searchParamsString));
    dispatch(fetchProductsByFilters({ collection, ...queryParams }));
  }, [dispatch, collection, searchParamsString]);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  useEffect(() => {
    if (!isSidebarOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleClickOutside = (e) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setIsSidebarOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsSidebarOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSidebarOpen]);

  const heading =
    !collection || collection.toLowerCase() === "all"
      ? "All Collection"
      : collection;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex flex-col lg:flex-row gap-6 lg:gap-8">
      {/* Mobile filter backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Filter sidebar (slide-over on Android, sticky column on laptop) */}
      <aside
        ref={sidebarRef}
        aria-label="Product filters"
        className={`${
          isSidebarOpen
            ? "translate-x-0 visible pointer-events-auto"
            : "-translate-x-full invisible pointer-events-none"
        } fixed inset-y-0 left-0 z-[60] w-[82%] max-w-xs h-dvh bg-white shadow-2xl overflow-y-auto transition-transform duration-300 lg:visible lg:pointer-events-auto lg:translate-x-0 lg:w-64 lg:shrink-0 lg:h-fit lg:shadow-none lg:border lg:border-gray-100 lg:rounded-2xl lg:sticky lg:top-28 lg:z-auto`}
      >
        <FilterSidebar onClose={() => setIsSidebarOpen(false)} />
      </aside>

      {/* Main grid area */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight text-gray-900">
              {heading}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              {loading ? "Updating..." : `${products.length} product${products.length === 1 ? "" : "s"}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSidebar}
              className="lg:hidden flex-1 sm:flex-initial border border-gray-300 rounded-xl px-4 py-2.5 text-sm font-semibold flex justify-center items-center gap-2 bg-white hover:bg-gray-50 cursor-pointer"
            >
              <FaFilter className="text-xs" /> Filters
            </button>
            <SortOptions />
          </div>
        </div>

        <ProductGrid products={products} loading={loading} error={error} />
      </div>
    </div>
  );
};

export default CollectionPages;
