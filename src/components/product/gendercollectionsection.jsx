import React from "react";
import { Link } from "react-router-dom";
import menscollectionimage from "../../assets/mens-collection.webp";
import womenscollectionimage from "../../assets/womens-collection.webp";

const GenderCollectionSection = () => {
  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
        {/* Women's collection */}
        <Link
          to="/collections/all?gender=Women"
          className="relative group overflow-hidden rounded-2xl block"
        >
          <img
            src={womenscollectionimage}
            alt="Women's Collection"
            className="w-full h-[380px] sm:h-[480px] lg:h-[600px] object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 sm:bottom-8 sm:left-8 bg-white/95 backdrop-blur-sm px-5 py-4 rounded-xl shadow-md">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
              Women&apos;s Collection
            </h2>
            <span className="text-sm font-semibold text-gray-700 underline underline-offset-4 group-hover:text-black">
              Shop Now
            </span>
          </div>
        </Link>

        {/* Men's collection */}
        <Link
          to="/collections/all?gender=Men"
          className="relative group overflow-hidden rounded-2xl block"
        >
          <img
            src={menscollectionimage}
            alt="Men's Collection"
            className="w-full h-[380px] sm:h-[480px] lg:h-[600px] object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 sm:bottom-8 sm:left-8 bg-white/95 backdrop-blur-sm px-5 py-4 rounded-xl shadow-md">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
              Men&apos;s Collection
            </h2>
            <span className="text-sm font-semibold text-gray-700 underline underline-offset-4 group-hover:text-black">
              Shop Now
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
};

export default GenderCollectionSection;
