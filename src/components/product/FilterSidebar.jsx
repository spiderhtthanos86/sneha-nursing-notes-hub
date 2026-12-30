import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { HiMiniXMark } from "react-icons/hi2";

const FilterSidebar = ({ onClose }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    category: "",
    gender: "",
    color: "",
    size: [],
    material: [],
    brand: [],
    minPrice: 0,
    maxPrice: 100,
  });

  const [priceRange, setPriceRange] = useState([0, 100]);

  const categories = ["Top Wear", "Bottom Wear"];
  const colors = ["Red", "Blue", "Black", "Green", "Yellow"];
  const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
  const materials = [
    "Cotton",
    "Cotton Blend",
    "Wool Blend",
    "Denim",
    "Polyester",
    "Viscose",
    "Fleece",
    "Linen Blend",
    "Silk Blend",
  ];
  const brands = [
    "Urban Threads",
    "Modern Fit",
    "Street Style",
    "Beach Breeze",
    "ChicStyle",
  ];
  const genders = ["Men", "Women"];

  useEffect(() => {
    const params = Object.fromEntries([...searchParams]);
    setFilters({
      category: params.category || "",
      gender: params.gender || "",
      color: params.color || "",
      size: params.size ? params.size.split(",") : [],
      material: params.material ? params.material.split(",") : [],
      brand: params.brand ? params.brand.split(",") : [],
      minPrice: Number(params.minPrice) || 0,
      maxPrice: Number(params.maxPrice) || 100,
    });
    setPriceRange([0, Number(params.maxPrice) || 100]);
  }, [searchParams]);

  const updateURLParams = (newFilters) => {
    const params = new URLSearchParams();
    // Preserve search and sortBy when adjusting sidebar filters
    const currentSearch = searchParams.get("search");
    const currentSort = searchParams.get("sortBy");
    if (currentSearch) params.set("search", currentSearch);
    if (currentSort) params.set("sortBy", currentSort);

    Object.keys(newFilters).forEach((key) => {
      if (Array.isArray(newFilters[key]) && newFilters[key].length > 0) {
        params.append(key, newFilters[key].join(","));
      } else if (newFilters[key] !== "" && newFilters[key] !== 0 && newFilters[key] !== undefined) {
        params.append(key, String(newFilters[key]));
      }
    });
    setSearchParams(params);
  };

  const handleFilterChange = (e) => {
    const { name, value, checked, type } = e.target;
    const newFilters = { ...filters };

    if (type === "checkbox") {
      if (checked) {
        newFilters[name] = [...(newFilters[name] || []), value];
      } else {
        newFilters[name] = (newFilters[name] || []).filter((item) => item !== value);
      }
    } else {
      newFilters[name] = value;
    }

    setFilters(newFilters);
    updateURLParams(newFilters);
  };

  const handlePriceChange = (e) => {
    const newPrice = Number(e.target.value);
    setPriceRange([0, newPrice]);
    const newFilters = { ...filters, minPrice: 0, maxPrice: newPrice };
    setFilters(newFilters);
    updateURLParams(newFilters);
  };

  const handleClearFilters = () => {
    const cleared = {
      category: "",
      gender: "",
      color: "",
      size: [],
      material: [],
      brand: [],
      minPrice: 0,
      maxPrice: 100,
    };
    setFilters(cleared);
    setPriceRange([0, 100]);
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="p-5">
      <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-gray-100">
        <h3 className="text-lg font-bold text-gray-900">Filters</h3>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-xs font-semibold text-gray-600 hover:text-gray-900 underline underline-offset-2 cursor-pointer"
          >
            Clear All
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600 lg:hidden cursor-pointer"
              aria-label="Close filters"
            >
              <HiMiniXMark className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Category filter */}
      <div className="mb-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
          Category
        </label>
        <div className="space-y-1.5">
          {categories.map((category) => (
            <label
              key={category}
              className="flex items-center gap-2.5 py-1 cursor-pointer"
            >
              <input
                checked={filters.category === category}
                value={category}
                onChange={handleFilterChange}
                type="radio"
                name="category"
                className="h-4 w-4 accent-gray-900 cursor-pointer"
              />
              <span className="text-sm text-gray-800">{category}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Gender filter */}
      <div className="mb-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
          Gender
        </label>
        <div className="space-y-1.5">
          {genders.map((gender) => (
            <label
              key={gender}
              className="flex items-center gap-2.5 py-1 cursor-pointer"
            >
              <input
                checked={filters.gender === gender}
                value={gender}
                onChange={handleFilterChange}
                type="radio"
                name="gender"
                className="h-4 w-4 accent-gray-900 cursor-pointer"
              />
              <span className="text-sm text-gray-800">{gender}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Color filter */}
      <div className="mb-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
          Color
        </label>
        <div className="flex flex-wrap gap-2.5">
          {colors.map((color) => (
            <button
              type="button"
              value={color}
              onClick={handleFilterChange}
              key={color}
              name="color"
              title={color}
              aria-label={`Filter by color ${color}`}
              className={`w-8 h-8 rounded-full border border-gray-300 cursor-pointer transition hover:scale-105 ${
                filters.color === color
                  ? "ring-2 ring-offset-2 ring-gray-900 border-gray-900"
                  : ""
              }`}
              style={{ backgroundColor: color.toLowerCase() }}
            />
          ))}
        </div>
      </div>

      {/* Size filter */}
      <div className="mb-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
          Size
        </label>
        <div className="space-y-1.5">
          {sizes.map((size) => (
            <label
              key={size}
              className="flex items-center gap-2.5 py-1 cursor-pointer"
            >
              <input
                checked={filters.size.includes(size)}
                value={size}
                onChange={handleFilterChange}
                type="checkbox"
                name="size"
                className="h-4 w-4 accent-gray-900 rounded cursor-pointer"
              />
              <span className="text-sm text-gray-800">{size}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Material filter */}
      <div className="mb-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
          Material
        </label>
        <div className="space-y-1.5">
          {materials.map((material) => (
            <label
              key={material}
              className="flex items-center gap-2.5 py-1 cursor-pointer"
            >
              <input
                checked={filters.material.includes(material)}
                value={material}
                onChange={handleFilterChange}
                type="checkbox"
                name="material"
                className="h-4 w-4 accent-gray-900 rounded cursor-pointer"
              />
              <span className="text-sm text-gray-800">{material}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Brand filter */}
      <div className="mb-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
          Brand
        </label>
        <div className="space-y-1.5">
          {brands.map((brand) => (
            <label
              key={brand}
              className="flex items-center gap-2.5 py-1 cursor-pointer"
            >
              <input
                checked={filters.brand.includes(brand)}
                value={brand}
                onChange={handleFilterChange}
                type="checkbox"
                name="brand"
                className="h-4 w-4 accent-gray-900 rounded cursor-pointer"
              />
              <span className="text-sm text-gray-800">{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price filter */}
      <div className="mb-4">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
          Price Range
        </label>
        <input
          value={priceRange[1]}
          onChange={handlePriceChange}
          type="range"
          name="priceRange"
          min={0}
          max={100}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-900"
        />
        <div className="flex justify-between text-xs font-semibold text-gray-700 mt-2">
          <span>₹0</span>
          <span>₹{priceRange[1]}</span>
        </div>
      </div>
    </div>
  );
};

export default FilterSidebar;
