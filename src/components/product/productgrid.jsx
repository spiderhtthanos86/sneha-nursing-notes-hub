import React from "react";
import { Link } from "react-router-dom";
import { formatPrice, getPricing } from "../../utils/currency";

const ProductGrid = ({ products, loading, error }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="animate-pulse">
            <div className="w-full h-52 sm:h-72 lg:h-80 bg-gray-200 rounded-2xl mb-3" />
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
          </div>
        ))}
      </div>
    );
  }
  if (error) {
    return <p className="text-center py-8 text-red-500">Error: {error}</p>;
  }
  if (!products || products.length === 0) {
    return (
      <p className="text-center py-10 text-gray-500">No products found.</p>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
      {products.map((product) => {
        const { price, hasDiscount, effectivePrice, discountPercent } =
          getPricing(product);

        return (
          <Link
            key={product._id}
            to={`/product/${product._id}`}
            className="group flex flex-col bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs hover:shadow-md transition-shadow duration-300"
          >
            <div className="relative w-full aspect-[3/4] overflow-hidden bg-gray-100">
              {hasDiscount && (
                <span className="absolute top-2.5 left-2.5 z-10 bg-red-600 text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full shadow-sm">
                  {discountPercent}% OFF
                </span>
              )}
              {product.images?.[0]?.url ? (
                <img
                  src={product.images[0].url}
                  alt={product.images[0].altText || product.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                  No image
                </div>
              )}
            </div>
            <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between">
              <h3 className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2 mb-2">
                {product.name}
              </h3>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <p className="text-gray-900 font-bold text-sm sm:text-base">
                  {formatPrice(effectivePrice)}
                </p>
                {hasDiscount && (
                  <p className="text-gray-400 line-through text-xs sm:text-sm">
                    {formatPrice(price)}
                  </p>
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default ProductGrid;
