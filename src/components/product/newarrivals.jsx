import React, { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import api from "../../utils/api";
import { formatPrice, getPricing } from "../../utils/currency";

const NewArrivals = () => {
  const scrollRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [newArrivals, setNewArrivals] = useState([]);

  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        const response = await api.get("/api/products/new-arrivals");
        setNewArrivals(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error(error);
      }
    };
    fetchNewArrivals();
  }, []);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = x - startX;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  const scroll = (direction) => {
    const scrollAmount = direction === "left" ? -320 : 320;
    scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  const updateScrollButtons = () => {
    const container = scrollRef.current;
    if (container) {
      const leftScroll = container.scrollLeft;
      const rightScrollable =
        container.scrollWidth > leftScroll + container.clientWidth + 2;
      setCanScrollLeft(leftScroll > 0);
      setCanScrollRight(rightScrollable);
    }
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (container) {
      container.addEventListener("scroll", updateScrollButtons);
      updateScrollButtons();
      return () => container.removeEventListener("scroll", updateScrollButtons);
    }
  }, [newArrivals]);

  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 mb-2">
            Just Dropped
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Explore New Arrivals
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Discover the latest styles freshly added to keep your wardrobe
            effortlessly sharp.
          </p>
        </div>

        {/* Scroll buttons */}
        <div className="flex justify-end gap-2 mb-4">
          <button
            type="button"
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            aria-label="Scroll left"
            className={`p-2.5 rounded-full border transition cursor-pointer ${
              canScrollLeft
                ? "bg-white border-gray-300 text-gray-900 hover:bg-gray-100"
                : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <FiChevronLeft className="text-xl" />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            aria-label="Scroll right"
            className={`p-2.5 rounded-full border transition cursor-pointer ${
              canScrollRight
                ? "bg-white border-gray-300 text-gray-900 hover:bg-gray-100"
                : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <FiChevronRight className="text-xl" />
          </button>
        </div>

        {/* Touch-friendly carousel */}
        <div
          ref={scrollRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className={`overflow-x-auto no-scrollbar snap-x snap-mandatory flex gap-4 sm:gap-6 pb-2 ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {newArrivals.map((product) => {
            const { price, hasDiscount, effectivePrice, discountPercent } =
              getPricing(product);
            return (
              <div
                key={product._id}
                className="snap-start shrink-0 w-[82%] sm:w-[46%] lg:w-[30%] xl:w-[23.5%] relative rounded-2xl overflow-hidden group bg-gray-100 shadow-sm"
              >
                {hasDiscount && (
                  <span className="absolute top-3 left-3 z-10 bg-red-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
                    {discountPercent}% OFF
                  </span>
                )}
                <img
                  draggable="false"
                  src={product.images?.[0]?.url}
                  alt={product.images?.[0]?.altText || product.name}
                  className="w-full h-[360px] sm:h-[420px] lg:h-[440px] object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <Link
                  to={`/product/${product._id}`}
                  className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent text-white p-4 pt-12 block"
                >
                  <h4 className="font-semibold text-sm sm:text-base line-clamp-1">
                    {product.name}
                  </h4>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-bold text-sm sm:text-base">
                      {formatPrice(effectivePrice)}
                    </span>
                    {hasDiscount && (
                      <span className="text-gray-300 line-through text-xs sm:text-sm">
                        {formatPrice(price)}
                      </span>
                    )}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default NewArrivals;
