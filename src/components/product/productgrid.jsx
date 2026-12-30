import React from "react";
import { Link } from "react-router-dom";
import { formatPrice, getPricing } from "../../utils/currency";

const ProductGrid = ({ products, loading, error }) => {
  if (loading) {
    return <p className="text-center py-6">Loading...</p>;
  }
  if (error) {
    return <p className="text-center py-6 text-red-500">Error: {error}</p>;
  }
  if (!products || products.length === 0) {
    return (
      <p className="text-center py-8 text-gray-500">No products found.</p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((product) => {
        const { price, hasDiscount, effectivePrice, discountPercent } =
          getPricing(product);

        return (
          <Link
            key={product._id}
            to={`/product/${product._id}`}
            className="block group"
          >
            <div className="bg-white p-4 rounded-lg">
              <div className="relative w-full h-96 mb-4 overflow-hidden rounded-lg bg-gray-100">
                {hasDiscount && (
                  <span className="absolute top-3 left-3 z-10 bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded">
                    {discountPercent}% OFF
                  </span>
                )}
                {product.images?.[0]?.url ? (
                  <img
                    src={product.images[0].url}
                    alt={product.images[0].altText || product.name}
                    className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No image
                  </div>
                )}
              </div>
              <h3 className="text-sm mb-2">{product.name}</h3>
              <div className="flex items-center gap-2">
                <p className="text-gray-900 font-semibold text-sm tracking-tight">
                  {formatPrice(effectivePrice)}
                </p>
                {hasDiscount && (
                  <p className="text-gray-400 line-through text-xs">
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
