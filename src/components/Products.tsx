import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Product } from '../types';
import { ShoppingCart, Zap } from 'lucide-react';
import { useCart } from '../contexts/CartContext';

interface ProductsProps {
  products: Product[];
  isLoading: boolean;
  error: string | null;
}

const Products: React.FC<ProductsProps> = ({ products, isLoading, error }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const handleAddToCart = (product: Product) => {
    if (product.colors && product.colors.length > 0) {
      addToCart({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0],
        selectedColor: product.colors[0].name,
      }, 1);
      console.log(`${product.name} added to cart.`);
    } else {
      navigate(`/product/${product.id}`);
    }
  };

  const handleBuyNow = (product: Product) => {
    if (product.colors && product.colors.length > 0) {
      addToCart({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0],
        selectedColor: product.colors[0].name,
      }, 1);
      navigate('/cart');
    } else {
      navigate(`/product/${product.id}`);
    }
  };

  return (
    <section id="shop" className="py-20 lg:py-32 bg-gradient-to-br from-yellow-100 to-green-100">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-4 font-header">
            Shop Sadie's Creations
          </h2>
          <p className="text-xl lg:text-2xl text-gray-900 max-w-3xl mx-auto font-body">
            Each piece is handcrafted with love and attention to detail. Pick your colors and make it uniquely yours!
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-12 max-w-7xl mx-auto">
          {isLoading && Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-3xl shadow-lg p-6 animate-pulse">
              <div className="w-full h-80 bg-gray-200 rounded-2xl mb-6"></div>
              <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
              <div className="h-10 bg-gray-200 rounded w-1/2 mx-auto mb-6"></div>
              <div className="h-12 bg-gray-200 rounded-xl w-full mb-3"></div>
              <div className="h-12 bg-gray-200 rounded-xl w-full"></div>
            </div>
          ))}
          {error && (
            <div className="md:col-span-2 lg:col-span-3 text-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
              <strong className="font-bold">Error! </strong>
              <span className="block sm:inline">Could not load featured products: {error}</span>
            </div>
          )}
          {!isLoading && !error && products.map((product) => {
            const descriptionText = Array.isArray(product.description)
              ? product.description.find(block => block.type === 'text')?.content || ''
              : '';

            return (
              <div 
                key={product.id} 
                className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden group flex flex-col"
              >
                <Link to={`/product/${product.id}`} className="block">
                  <div className="relative overflow-hidden">
                    <img 
                      src={product.images[0]} 
                      alt={product.name}
                      className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    {product.originalPrice && (
                      <div className="absolute top-4 right-4 bg-pink-500 text-white text-sm font-bold px-3 py-1 rounded-full shadow-md">
                        SALE
                      </div>
                    )}
                  </div>
                </Link>
                
                <div className="p-6 flex flex-col flex-grow">
                  <Link to={`/product/${product.id}`} className="block text-center mb-4">
                    <h3 className="text-2xl font-bold text-gray-900 font-header hover:text-pink-500 transition-colors">{product.name}</h3>
                    <div className="text-3xl font-bold text-gray-800 font-header mt-2 flex justify-center items-baseline gap-2">
                      {product.originalPrice && (
                        <span className="text-2xl text-gray-400 line-through">${product.originalPrice.toFixed(2)}</span>
                      )}
                      <span>${product.price.toFixed(2)}</span>
                    </div>
                  </Link>
                  
                  <p className="text-gray-900 mb-6 leading-relaxed font-body text-lg text-center flex-grow">
                    {descriptionText.substring(0, 100)}{descriptionText.length > 100 ? '...' : ''}
                  </p>
                  
                  <div className="mt-auto text-center space-y-3">
                    <button 
                      onClick={() => handleAddToCart(product)}
                      className="w-full flex items-center justify-center bg-green-500 hover:bg-green-600 text-gray-900 py-3 px-5 rounded-xl font-semibold transition-all duration-200 group/button font-body border-2 border-gray-900 text-lg transform hover:scale-105"
                    >
                      <ShoppingCart className="w-5 h-5 mr-2 transition-transform duration-300 group-hover/button:rotate-[-12deg]" />
                      Add to Cart
                    </button>
                    <button 
                      onClick={() => handleBuyNow(product)}
                      className="w-full flex items-center justify-center bg-pink-500 hover:bg-pink-600 text-gray-900 py-3 px-5 rounded-xl font-semibold transition-all duration-200 group/button font-body border-2 border-gray-900 text-lg transform hover:scale-105"
                    >
                      <Zap className="w-5 h-5 mr-2 transition-transform duration-300 group-hover/button:scale-125" />
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="text-center mt-20">
          <p className="text-xl text-gray-900 mb-6 font-body">Want something totally unique? Let's create it together!</p>
          <Link to="/shop" className="inline-block bg-pink-500 hover:bg-pink-600 text-gray-900 px-10 py-5 rounded-xl font-semibold text-xl transition-all duration-200 transform hover:scale-105 shadow-lg font-body border-2 border-gray-900">
            Explore All Products
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Products;
