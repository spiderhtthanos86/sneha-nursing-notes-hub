import React from "react";
import { TbBrandMeta } from "react-icons/tb";
import { IoLogoInstagram } from "react-icons/io";
import { RiTwitterXLine } from "react-icons/ri";

function Topbar() {
  return (
    <div className="bg-gray-950 text-white">
      <div className="container mx-auto flex justify-between items-center py-2 px-4 sm:px-6 lg:px-8 text-xs sm:text-sm">
        <div className="hidden md:flex items-center space-x-4">
          <a href="#" className="text-gray-300 hover:text-white transition" aria-label="Meta">
            <TbBrandMeta className="h-4 w-4" />
          </a>
          <a href="#" className="text-gray-300 hover:text-white transition" aria-label="Instagram">
            <IoLogoInstagram className="h-4 w-4" />
          </a>
          <a href="#" className="text-gray-300 hover:text-white transition" aria-label="X">
            <RiTwitterXLine className="h-3.5 w-3.5" />
          </a>
        </div>
        <div className="text-center flex-grow font-medium tracking-wide">
          <span>Free shipping across India on orders over ₹999</span>
        </div>
        <div className="hidden md:block">
          <a href="tel:+1234566778" className="text-gray-300 hover:text-white transition">
            +1 (123) 567-890
          </a>
        </div>
      </div>
    </div>
  );
}

export default Topbar;
