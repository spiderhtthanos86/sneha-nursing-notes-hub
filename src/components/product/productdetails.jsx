import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import Productgrid from "./productgrid";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import {
  fetchProductDetails,
  fetchSimilarProducts,
} from "../../redux/slices/productSlice";
import { addtoCart } from "../../redux/slices/cartSlice";
import { formatPrice, getPricing } from "../../utils/currency";

const Productdetails = ({ productId }) => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { selectedProduct, loading, error, similarProducts } = useSelector(
    (state) => state.products
  );
  const { guestId } = useSelector((state) => state.auth);

  const [mainImage, setMainImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const productFetchId = productId || id;

  useEffect(() => {
    if (productFetchId) {
      setSelectedSize("");
      setSelectedColor("");
      setQuantity(1);
      dispatch(fetchProductDetails(productFetchId));
      dispatch(fetchSimilarProducts({ id: productFetchId }));
    }
  }, [dispatch, productFetchId]);

  useEffect(() => {
    if (selectedProduct?.images?.length > 0) {
      setMainImage(selectedProduct.images[0].url);
    } else {
      setMainImage("");
    }
  }, [selectedProduct]);

  const maxStock = Number(selectedProduct?.countInStock) || 0;
  const isOutOfStock = maxStock <= 0;

  const handleAddToCart = async () => {
    if (isOutOfStock) {
      toast.error("This product is currently out of stock.", { duration: 1500 });
      return;
    }
    if (!selectedSize || !selectedColor) {
      toast.error("Please select a size and color before adding to cart.", {
        duration: 1500,
      });
      return;
    }

    setIsButtonDisabled(true);
    try {
      const resultAction = await dispatch(
        addtoCart({
          productId: productFetchId,
          quantity,
          size: selectedSize,
          color: selectedColor,
          guestId,
        })
      );

      if (addtoCart.fulfilled.match(resultAction)) {
        toast.success("Product added to cart", { duration: 1200 });
      } else {
        toast.error(
          resultAction.payload?.message || "Failed to add product to cart",
          { duration: 2000 }
        );
      }
    } finally {
      setIsButtonDisabled(false);
    }
  };

  const handleQuantityChange = (action) => {
    if (action === "plus" && quantity < maxStock) {
      setQuantity((prev) => prev + 1);
    }
    if (action === "minus" && quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  return (
    <div className="p-6">
      {loading && <p className="text-center">Loading...</p>}
      {error && <p className="text-center text-red-500">Error: {error}</p>}

      {!loading && !error && selectedProduct && (
        <div className="max-w-6xl mx-auto bg-white p-8 rounded-lg">
          <div className="flex flex-col md:flex-row">
            {/* Left thumbnails */}
            <div className="hidden md:flex flex-col space-y-4 mr-6">
              {selectedProduct.images?.map((image, index) => (
                <img
                  key={image.url || index}
                  src={image.url}
                  alt={image.altText || `Thumbnail ${index + 1}`}
                  className={`w-20 h-20 object-cover rounded-lg cursor-pointer border ${
                    mainImage === image.url ? "border-black" : "border-gray-300"
                  }`}
                  onClick={() => setMainImage(image.url)}
                />
              ))}
            </div>

            {/* Main image */}
            <div className="md:w-1/2">
              <div className="mb-4">
                {mainImage ? (
                  <img
                    src={mainImage}
                    alt={selectedProduct.name}
                    className="w-full h-auto object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                    No image available
                  </div>
                )}
              </div>
            </div>

            {/* Mobile thumbnails */}
            <div className="md:hidden flex overflow-x-auto space-x-4 mb-4">
              {selectedProduct.images?.map((image, index) => (
                <img
                  key={image.url || index}
                  src={image.url}
                  alt={image.altText || `Thumbnail ${index + 1}`}
                  onClick={() => setMainImage(image.url)}
                  className={`w-20 h-20 object-cover rounded-lg cursor-pointer border shrink-0 ${
                    mainImage === image.url ? "border-black" : "border-gray-300"
                  }`}
                />
              ))}
            </div>

            {/* Right side */}
            <div className="md:w-1/2 md:ml-10">
              <h1 className="text-2xl md:text-3xl font-semibold mb-2">
                {selectedProduct.name}
              </h1>
              {(() => {
                const { price, hasDiscount, effectivePrice, discountPercent } =
                  getPricing(selectedProduct);
                return (
                  <div className="flex items-center gap-3 mb-2">
                    <p className="text-2xl text-gray-900 font-bold">
                      {formatPrice(effectivePrice)}
                    </p>
                    {hasDiscount && (
                      <>
                        <p className="text-lg text-gray-400 line-through">
                          {formatPrice(price)}
                        </p>
                        <span className="bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded">
                          {discountPercent}% OFF
                        </span>
                      </>
                    )}
                  </div>
                );
              })()}
              <p className="text-sm mb-3">
                {isOutOfStock ? (
                  <span className="text-red-600 font-medium">Out of Stock</span>
                ) : (
                  <span className="text-green-700 font-medium">
                    In Stock ({maxStock} available)
                  </span>
                )}
              </p>
              <p className="text-gray-600 mb-4">{selectedProduct.description}</p>

              {/* Colors */}
              <div className="mb-4">
                <p className="text-gray-700">Color:</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedProduct.colors?.map((color) => (
                    <button
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      key={color}
                      title={color}
                      aria-label={`Select color ${color}`}
                      className={`w-8 h-8 rounded-full border cursor-pointer ${
                        selectedColor === color
                          ? "border-4 border-black"
                          : "border-gray-300"
                      }`}
                      style={{
                        backgroundColor: color.toLowerCase(),
                        filter: "brightness(0.85)",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Sizes */}
              <div className="mb-4">
                <p className="text-gray-700">Size:</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedProduct.sizes?.map((size) => (
                    <button
                      type="button"
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded border cursor-pointer ${
                        selectedSize === size ? "bg-black text-white" : ""
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-6">
                <p className="text-gray-700">Quantity:</p>
                <div className="flex items-center space-x-4 mt-2">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange("minus")}
                    disabled={quantity <= 1}
                    className="px-3 py-1 bg-gray-200 rounded text-lg disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="text-lg">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange("plus")}
                    disabled={quantity >= maxStock}
                    className="px-3 py-1 bg-gray-200 rounded text-lg disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Add to cart */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isButtonDisabled || isOutOfStock}
                className={`bg-black text-white py-2.5 px-6 rounded w-full mb-4 ${
                  isButtonDisabled || isOutOfStock
                    ? "cursor-not-allowed opacity-50"
                    : "hover:bg-gray-900"
                }`}
              >
                {isOutOfStock
                  ? "Out of Stock"
                  : isButtonDisabled
                  ? "Adding..."
                  : "ADD TO CART"}
              </button>

              {/* Characteristics */}
              <div className="mt-10 text-gray-700">
                <h3 className="text-xl font-bold mb-4">Characteristics:</h3>
                <table className="w-full text-left text-sm text-gray-600">
                  <tbody>
                    <tr>
                      <td className="py-1 font-medium">Brand</td>
                      <td className="py-1">{selectedProduct.brand || "N/A"}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-medium">Material</td>
                      <td className="py-1">{selectedProduct.material || "N/A"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Similar products */}
          <div className="mt-20">
            <h2 className="text-2xl text-center font-medium mb-4">
              You may also like
            </h2>
            <Productgrid
              products={similarProducts}
              loading={loading}
              error={error}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Productdetails;
