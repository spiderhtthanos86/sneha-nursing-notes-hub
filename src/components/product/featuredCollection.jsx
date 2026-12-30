import React from "react";
import featured from "../../assets/featured.webp";
import { Link } from "react-router-dom";

const FeaturedCollection = () => {
  return (
    <section className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto flex flex-col-reverse lg:flex-row items-stretch bg-emerald-50 rounded-3xl overflow-hidden shadow-xs">
        {/* Left text */}
        <div className="lg:w-1/2 p-7 sm:p-10 lg:p-14 flex flex-col justify-center text-center lg:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-3">
            Comfort &amp; Style
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-4 sm:mb-6">
            Apparel made for your everyday life
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-gray-600 leading-relaxed mb-6 sm:mb-8">
            Discover breathable fabrics, clean silhouettes, and versatile pieces
            designed to look sharp from morning commutes to weekend getaways.
          </p>
          <div>
            <Link
              to="/collections/all"
              className="inline-block bg-gray-900 text-white px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-black active:scale-95 transition"
            >
              Shop Now
            </Link>
          </div>
        </div>
        {/* Right image */}
        <div className="lg:w-1/2">
          <img
            className="w-full h-72 sm:h-96 lg:h-full object-cover"
            src={featured}
            alt="Featured collection"
          />
        </div>
      </div>
    </section>
  );
};

export default FeaturedCollection;
