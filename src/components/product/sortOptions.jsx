import React from "react";
import { useSearchParams } from "react-router-dom";

const SortOptions = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const handleSortChange = (e) => {
    const sortBy = e.target.value;
    const nextParams = new URLSearchParams(searchParams);
    if (sortBy) {
      nextParams.set("sortBy", sortBy);
    } else {
      nextParams.delete("sortBy");
    }
    setSearchParams(nextParams);
  };

  return (
    <div className="flex items-center">
      <select
        id="sort"
        aria-label="Sort products"
        value={searchParams.get("sortBy") || ""}
        onChange={handleSortChange}
        className="border border-gray-300 bg-white px-3 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 cursor-pointer"
      >
        <option value="">Sort: Default</option>
        <option value="priceAsc">Price: Low to High</option>
        <option value="priceDesc">Price: High to Low</option>
        <option value="popularity">Popularity</option>
      </select>
    </div>
  );
};

export default SortOptions;
