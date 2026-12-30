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
    <div>
      <Hero />
      <Gendercollection />
      <NewArrivals />

      {/* Best Seller */}
      <h2 className="text-3xl text-center font-bold mb-4">Best Seller</h2>
      {bestSellerProduct ? (
        <Productdetails productId={bestSellerProduct._id} />
      ) : (
        <p className="text-center py-8 text-gray-500">
          Loading best seller product...
        </p>
      )}

      {/* Women's Top Wear — 1 row (4 products) */}
      <section className="container mx-auto px-4 lg:px-0 mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-3xl font-bold">Top Wear for Women</h2>
          <Link
            to="/collections/all?gender=Women&category=Top Wear"
            className="text-sm font-medium underline hover:text-gray-600"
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

      {/* Men's Top Wear — 1 row (4 products) */}
      <section className="container mx-auto px-4 lg:px-0 mt-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-3xl font-bold">Top Wear for Men</h2>
          <Link
            to="/collections/all?gender=Men&category=Top Wear"
            className="text-sm font-medium underline hover:text-gray-600"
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
