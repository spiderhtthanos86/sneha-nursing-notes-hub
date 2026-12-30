import React from "react";
import { HiOutlineCreditCard, HiShoppingBag } from "react-icons/hi";
import { HiArrowPathRoundedSquare } from "react-icons/hi2";

const FeaturesSection = () => {
  const features = [
    {
      icon: HiShoppingBag,
      title: "Free Shipping",
      desc: "On all orders over ₹999",
    },
    {
      icon: HiOutlineCreditCard,
      title: "Secure Checkout",
      desc: "UPI, Cards, NetBanking & COD",
    },
    {
      icon: HiArrowPathRoundedSquare,
      title: "Easy Returns",
      desc: "Hassle-free returns & support",
    },
  ];

  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="container mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {features.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex flex-col items-center text-center p-6 rounded-2xl border border-gray-100 bg-gray-50/70"
            >
              <div className="p-3.5 rounded-full bg-white shadow-xs mb-3 text-gray-900">
                <Icon className="text-2xl" />
              </div>
              <h4 className="text-sm sm:text-base font-bold text-gray-900 mb-1">
                {item.title}
              </h4>
              <p className="text-gray-600 text-xs sm:text-sm">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FeaturesSection;
