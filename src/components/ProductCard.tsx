import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import StarRating from './StarRating';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  return (
    <Link to={`/product/${product.id}`} className="group block bg-white rounded-lg overflow-hidden transition-shadow duration-300 hover:shadow-xl border">
      <div className="relative pt-[100%]">
        <img 
          src={product.images[0]} 
          alt={product.name} 
          className="absolute top-0 left-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-4 text-center">
        <h3 className="text-lg font-semibold text-gray-800 font-header truncate">{product.name}</h3>
        <div className="flex items-center justify-center gap-2 mt-2">
          <p className="text-xl font-bold text-pink-500 font-body">${product.price.toFixed(2)}</p>
          {product.originalPrice && product.originalPrice > product.price && (
             <p className="text-sm text-gray-500 line-through font-body">${product.originalPrice.toFixed(2)}</p>
          )}
        </div>
        <div className="flex items-center justify-center gap-2 mt-2">
          <StarRating rating={product.rating} />
          <span className="text-sm text-gray-600">{product.reviewCount} Reviews</span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
