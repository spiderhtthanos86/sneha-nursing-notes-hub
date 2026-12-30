import React from "react";
import heroImg from "../../assets/rabbit-hero.webp";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative overflow-hidden">
      <img
        src={heroImg}
        alt="Featured vacation outfits"
        className="w-full h-[460px] sm:h-[560px] md:h-[640px] lg:h-[760px] object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/15 flex items-center justify-center">
        <div className="text-center text-white px-6 max-w-4xl">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.28em] text-gray-200 mb-3">
            New Season 2026
          </p>
          <h1 className="text-5xl sm:text-6xl md:text-8xl lg:text-9xl font-extrabold tracking-tighter uppercase leading-none mb-4 sm:mb-6">
            Vacation
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-gray-100 max-w-xl mx-auto mb-6 sm:mb-8">
            Effortless outfits crafted for comfort and style, delivered fast
            across India.
          </p>
          <Link
            to="/collections/all"
            className="inline-block bg-white text-gray-950 px-8 py-3 rounded-full text-sm sm:text-base font-bold uppercase tracking-wider shadow-lg hover:bg-gray-100 active:scale-95 transition"
          >
            Shop Now
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;
