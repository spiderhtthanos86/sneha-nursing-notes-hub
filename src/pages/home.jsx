import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Hero from "../components/layout/hero";
import Gendercollection from "../components/product/gendercollectionsection";
import NewArrivals from "../components/product/newarrivals";
import Productdetails from "../components/product/productdetails";
import ProductGrid from "../components/product/productgrid";
import Featuredcollection from "../components/product/featuredCollection";
import FeaturesSection from "../components/product/featuresSection";
import api from "../utils/api";

const Home = () => {
  const [bestSellerProduct, setBestSellerProduct] = useState(null);
  const [womenTopWear, setWomenTopWear] = useState([]);
  const [menTopWear, setMenTopWear] = useState([]);
  const [loadingSections, setLoadingSections] = useState(true);
  const [sectionsError, setSectionsError] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchHomeProducts = async () => {
      try {
        setLoadingSections(true);
        const [womenRes, menRes, bestSellerRes] = await Promise.all([
          api.get("/api/products", {
            params: { gender: "Women", category: "Top Wear", limit: 4 },
          }),
          api.get("/api/products", {
            params: { gender: "Men", category: "Top Wear", limit: 4 },
          }),
          api.get("/api/products/best-seller").catch(() => ({ data: null })),
        ]);

        if (!active) return;
        setWomenTopWear(Array.isArray(womenRes.data) ? womenRes.data : []);
        setMenTopWear(Array.isArray(menRes.data) ? menRes.data : []);
        setBestSellerProduct(bestSellerRes.data || null);
      } catch (err) {
        if (!active) return;
        setSectionsError(
          err.response?.data?.message || err.message || "Failed to load products"
        );
      } finally {
        if (active) setLoadingSections(false);
      }
    };

    fetchHomeProducts();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="overflow-x-hidden">
      <Hero />
      <Gendercollection />
      <NewArrivals />

      {/* Best Seller */}
      <section className="py-10 sm:py-14 bg-gray-50/70">
        <div className="container mx-auto px-4">
          <div className="text-center mb-6 sm:mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 mb-2">
              Customer Favorite
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
              Best Seller
            </h2>
          </div>
          {bestSellerProduct ? (
            <Productdetails productId={bestSellerProduct._id} />
          ) : (
            <p className="text-center py-8 text-gray-500">
              Loading best seller product...
            </p>
          )}
        </div>
      </section>

      {/* Women's Top Wear — centered heading, 1 row (4 products on laptop, 2x2 on phone) */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="text-center mb-6 sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 mb-2">
            Curated Styles
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
            Top Wear for Women
          </h2>
          <Link
            to="/collections/all?gender=Women&category=Top Wear"
            className="inline-block mt-3 text-sm font-semibold text-gray-700 underline underline-offset-4 hover:text-black transition"
          >
            View All
          </Link>
        </div>
        <ProductGrid
          products={womenTopWear}
          loading={loadingSections}
          error={sectionsError}
        />
      </section>

      {/* Men's Top Wear — centered heading, 1 row (4 products on laptop, 2x2 on phone) */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 border-t border-gray-100">
        <div className="text-center mb-6 sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 mb-2">
            Everyday Essentials
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
            Top Wear for Men
          </h2>
          <Link
            to="/collections/all?gender=Men&category=Top Wear"
            className="inline-block mt-3 text-sm font-semibold text-gray-700 underline underline-offset-4 hover:text-black transition"
          >
            View All
          </Link>
        </div>
        <ProductGrid
          products={menTopWear}
          loading={loadingSections}
          error={sectionsError}
        />
      </section>

      <Featuredcollection />
      <FeaturesSection />
    </div>
  );
};

export default Home;
