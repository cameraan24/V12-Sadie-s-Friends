import React from 'react';
import { Product } from '../types';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';

interface ShopProps {
  products: Product[];
  isLoading: boolean;
  error: string | null;
}

const Shop: React.FC<ShopProps> = ({ products, isLoading, error }) => {
  return (
    <div className="bg-gray-50 font-body">
      <Header />
      <main>
        <div className="bg-gradient-to-br from-pink-50 to-yellow-50 py-16">
          <div className="container mx-auto px-4 text-center">
            <p className="text-lg text-pink-500 font-semibold font-header">Our Collection</p>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mt-2 font-header">Handmade With Love</h1>
            <p className="mt-4 max-w-2xl mx-auto text-gray-600">
              Browse our collection of unique, handcrafted crochet buddies. Each one is made with care by Sadie and waiting for a new home!
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <div className="flex justify-between items-center mb-8">
            <p className="text-gray-600">
              {isLoading ? 'Loading...' : `Showing ${products.length} of ${products.length} products`}
            </p>
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-200 transition">
                <SlidersHorizontal size={18} />
                Filter
              </button>
              <button className="flex items-center gap-2 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-200 transition">
                Sort by <ChevronDown size={18} />
              </button>
            </div>
          </div>

          {error && (
            <div className="col-span-full bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-center" role="alert">
              <strong className="font-bold">Oops! </strong>
              <span className="block sm:inline">Something went wrong while fetching products: {error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
            {isLoading && Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-md p-4 animate-pulse">
                <div className="w-full h-48 bg-gray-200 rounded-xl mb-4"></div>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
            {!isLoading && !error && products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Shop;
