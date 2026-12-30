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
  const isStandalonePage = Boolean(!productId && id);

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
    <div className={isStandalonePage ? "py-6 sm:py-10 px-4 sm:px-6 lg:px-8" : "px-2 sm:px-4"}>
      {loading && (
        <div className="max-w-6xl mx-auto p-8 text-center text-gray-500">
          Loading product details...
        </div>
      )}
      {error && (
        <p className="text-center text-red-500 py-6">Error: {error}</p>
      )}

      {!loading && !error && selectedProduct && (
        <div className="max-w-6xl mx-auto bg-white p-4 sm:p-8 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex flex-col md:flex-row gap-6 md:gap-10">
            {/* Desktop thumbnails */}
            <div className="hidden md:flex flex-col space-y-3 shrink-0">
              {selectedProduct.images?.map((image, index) => (
                <img
                  key={image.url || index}
                  src={image.url}
                  alt={image.altText || `Thumbnail ${index + 1}`}
                  className={`w-20 h-24 object-cover rounded-xl cursor-pointer border-2 transition ${
                    mainImage === image.url
                      ? "border-gray-900"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                  onClick={() => setMainImage(image.url)}
                />
              ))}
            </div>

            {/* Main image */}
            <div className="md:w-1/2">
              <div className="overflow-hidden rounded-2xl bg-gray-100 aspect-[4/5]">
                {mainImage ? (
                  <img
                    src={mainImage}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No image available
                  </div>
                )}
              </div>

              {/* Mobile thumbnails */}
              <div className="md:hidden flex overflow-x-auto no-scrollbar gap-3 mt-3">
                {selectedProduct.images?.map((image, index) => (
                  <img
                    key={image.url || index}
                    src={image.url}
                    alt={image.altText || `Thumbnail ${index + 1}`}
                    onClick={() => setMainImage(image.url)}
                    className={`w-16 h-20 object-cover rounded-xl cursor-pointer border-2 shrink-0 ${
                      mainImage === image.url
                        ? "border-gray-900"
                        : "border-transparent opacity-75"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Details panel */}
            <div className="md:w-1/2 flex flex-col justify-center">
              {selectedProduct.brand && (
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500 mb-1">
                  {selectedProduct.brand}
                </p>
              )}
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 leading-tight">
                {selectedProduct.name}
              </h1>

              {(() => {
                const { price, hasDiscount, effectivePrice, discountPercent } =
                  getPricing(selectedProduct);
                return (
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <p className="text-2xl sm:text-3xl text-gray-900 font-extrabold">
                      {formatPrice(effectivePrice)}
                    </p>
                    {hasDiscount && (
                      <>
                        <p className="text-lg text-gray-400 line-through">
                          {formatPrice(price)}
                        </p>
                        <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                          {discountPercent}% OFF
                        </span>
                      </>
                    )}
                  </div>
                );
              })()}

              <p className="text-xs sm:text-sm mb-4">
                {isOutOfStock ? (
                  <span className="inline-block px-2.5 py-1 rounded-full bg-red-50 text-red-700 font-semibold">
                    Out of Stock
                  </span>
                ) : (
                  <span className="inline-block px-2.5 py-1 rounded-full bg-green-50 text-green-700 font-semibold">
                    In Stock ({maxStock} available)
                  </span>
                )}
              </p>

              <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-6">
                {selectedProduct.description}
              </p>

              {/* Colors */}
              <div className="mb-5">
                <p className="text-sm font-semibold text-gray-800 mb-2">
                  Color:{" "}
                  <span className="font-normal text-gray-500">
                    {selectedColor || "Select a color"}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {selectedProduct.colors?.map((color) => (
                    <button
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      key={color}
                      title={color}
                      aria-label={`Select color ${color}`}
                      className={`w-9 h-9 rounded-full border cursor-pointer transition ${
                        selectedColor === color
                          ? "ring-2 ring-offset-2 ring-gray-900 border-gray-900 scale-105"
                          : "border-gray-300"
                      }`}
                      style={{
                        backgroundColor: color.toLowerCase(),
                        filter: "brightness(0.9)",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Sizes */}
              <div className="mb-5">
                <p className="text-sm font-semibold text-gray-800 mb-2">
                  Size:{" "}
                  <span className="font-normal text-gray-500">
                    {selectedSize || "Select a size"}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.sizes?.map((size) => (
                    <button
                      type="button"
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[46px] h-[44px] px-3.5 rounded-xl border text-sm font-semibold cursor-pointer transition ${
                        selectedSize === size
                          ? "bg-gray-900 text-white border-gray-900"
                          : "bg-white text-gray-800 border-gray-300 hover:border-gray-900"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-6">
                <p className="text-sm font-semibold text-gray-800 mb-2">
                  Quantity
                </p>
                <div className="inline-flex items-center border border-gray-300 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange("minus")}
                    disabled={quantity <= 1}
                    className="w-11 h-11 flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-lg font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-12 text-center font-semibold text-base">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange("plus")}
                    disabled={quantity >= maxStock}
                    className="w-11 h-11 flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-lg font-semibold disabled:opacity-40 cursor-pointer"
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
                className={`w-full py-3.5 px-6 rounded-xl text-sm sm:text-base font-bold uppercase tracking-wider transition ${
                  isButtonDisabled || isOutOfStock
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-gray-900 text-white hover:bg-black active:scale-[0.99] cursor-pointer shadow-sm"
                }`}
              >
                {isOutOfStock
                  ? "Out of Stock"
                  : isButtonDisabled
                  ? "Adding..."
                  : "Add to Cart"}
              </button>

              {/* Characteristics */}
              <div className="mt-8 pt-6 border-t border-gray-100">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-800 mb-3">
                  Product Details
                </h3>
                <dl className="grid grid-cols-2 gap-y-2 text-sm">
                  <dt className="text-gray-500">Brand</dt>
                  <dd className="text-gray-900 font-medium">
                    {selectedProduct.brand || "N/A"}
                  </dd>
                  <dt className="text-gray-500">Material</dt>
                  <dd className="text-gray-900 font-medium">
                    {selectedProduct.material || "N/A"}
                  </dd>
                  <dt className="text-gray-500">Category</dt>
                  <dd className="text-gray-900 font-medium">
                    {selectedProduct.category || "N/A"}
                  </dd>
                  <dt className="text-gray-500">SKU</dt>
                  <dd className="text-gray-900 font-medium">
                    {selectedProduct.sku || "N/A"}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          {/* Similar products (show cleanly on standalone product page) */}
          {isStandalonePage && similarProducts?.length > 0 && (
            <div className="mt-14 sm:mt-20 pt-10 border-t border-gray-100">
              <div className="text-center mb-6 sm:mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  You May Also Like
                </h2>
              </div>
              <Productgrid
                products={similarProducts}
                loading={loading}
                error={error}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Productdetails;
