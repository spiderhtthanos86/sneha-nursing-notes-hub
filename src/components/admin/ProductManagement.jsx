import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  deleteProduct,
  fetchAdminProducts,
} from "../../redux/slices/adminProductSlice";
import { formatPrice, getPricing } from "../../utils/currency";

const ProductManagement = () => {
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector(
    (state) => state.adminProducts
  );

  useEffect(() => {
    dispatch(fetchAdminProducts());
  }, [dispatch]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    const res = await dispatch(deleteProduct(id));
    if (deleteProduct.fulfilled.match(res)) {
      toast.success("Product deleted");
    } else {
      toast.error(res.payload || "Failed to delete product");
    }
  };

  if (loading) return <p className="p-4 text-gray-500">Loading products...</p>;
  if (error) return <p className="p-4 text-red-500">Error: {error}</p>;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Product Management</h2>
        <Link
          to="/admin/products/new"
          className="bg-gray-900 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-black transition text-center"
        >
          + Add New Product
        </Link>
      </div>

      <div className="bg-white border border-gray-100 shadow-xs rounded-2xl overflow-x-auto">
        <table className="min-w-full text-left text-gray-600 text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="py-3.5 px-4">Name</th>
              <th className="py-3.5 px-4">Price</th>
              <th className="py-3.5 px-4">Stock</th>
              <th className="py-3.5 px-4">SKU</th>
              <th className="py-3.5 px-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.length > 0 ? (
              products.map((product) => {
                const { price, hasDiscount, effectivePrice, discountPercent } =
                  getPricing(product);
                return (
                  <tr key={product._id} className="hover:bg-gray-50 transition">
                    <td className="p-4 font-semibold text-gray-900 whitespace-nowrap">
                      {product.name}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <span className="font-semibold text-gray-900">
                          {formatPrice(effectivePrice)}
                        </span>
                        {hasDiscount && (
                          <>
                            <span className="text-xs text-gray-400 line-through">
                              {formatPrice(price)}
                            </span>
                            <span className="text-[11px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-semibold">
                              {discountPercent}% OFF
                            </span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="p-4">{product.countInStock}</td>
                    <td className="p-4 whitespace-nowrap">{product.sku}</td>
                    <td className="p-4 whitespace-nowrap space-x-2">
                      <Link
                        to={`/admin/products/${product._id}/edit`}
                        className="inline-block bg-amber-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-amber-600 transition"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-700 transition cursor-pointer"
                        onClick={() => handleDelete(product._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductManagement;
