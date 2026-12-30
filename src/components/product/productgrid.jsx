import React from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/currency";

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
      {products.map((product) => (
        <Link
          key={product._id}
          to={`/product/${product._id}`}
          className="block group"
        >
          <div className="bg-white p-4 rounded-lg">
            <div className="w-full h-96 mb-4 overflow-hidden rounded-lg bg-gray-100">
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
            <p className="text-gray-500 font-medium text-sm tracking-tight">
              {formatPrice(product.price)}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default ProductGrid;
