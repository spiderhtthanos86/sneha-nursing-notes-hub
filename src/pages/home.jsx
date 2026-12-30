import React, { useEffect, useState } from "react";
import Hero from "../components/layout/hero";
import Gendercollection from "../components/product/gendercollectionsection";
import NewArrivals from "../components/product/newarrivals";
import Productdetails from "../components/product/productdetails";
import ProductGrid from "../components/product/productgrid";
import Featuredcollection from "../components/product/featuredCollection";
import FeaturesSection from "../components/product/featuresSection";
import { useDispatch, useSelector } from "react-redux";
import { fetchProductsByFilters } from "../redux/slices/productSlice";
import api from "../utils/api";

const Home = () => {
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector((state) => state.products);
  const [bestSellerProduct, setBestSellerProduct] = useState(null);

  useEffect(() => {
    dispatch(
      fetchProductsByFilters({
        gender: "Women",
        category: "Top Wear",
        limit: 8,
      })
    );

    const fetchBestSeller = async () => {
      try {
        const response = await api.get("/api/products/best-seller");
        setBestSellerProduct(response.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchBestSeller();
  }, [dispatch]);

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

      <div className="container mx-auto px-4 lg:px-0">
        <h2 className="text-3xl text-center font-bold mb-4">
          Top Wear for Women
        </h2>
        <ProductGrid products={products} loading={loading} error={error} />
      </div>

      <Featuredcollection />
      <FeaturesSection />
    </div>
  );
};

export default Home;
