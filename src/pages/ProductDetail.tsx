import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Product } from '../types';
import Header from '../components/Header';
import Footer from '../components/Footer';
import StarRating from '../components/StarRating';
import { CheckCircle, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useCart } from '../contexts/CartContext.tsx';

interface ProductDetailProps {
  products: Product[];
}

const ProductDetail: React.FC<ProductDetailProps> = ({ products }) => {
  const { id } = useParams<{ id: string }>();
  const product = products.find(p => p.id === id);
  
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [selectedImage, setSelectedImage] = useState(product?.images[0] || '');
  const [selectedColor, setSelectedColor] = useState(product?.colors[0].name || '');
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  // Set selected image when product data is available
  React.useEffect(() => {
    if (product && product.images.length > 0) {
      setSelectedImage(product.images[0]);
    }
    if (product && product.colors.length > 0) {
      setSelectedColor(product.colors[0].name);
    }
  }, [product]);

  if (!product) {
    return (
      <div>
        <Header />
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">Product not found</h2>
          <Link to="/shop" className="text-pink-500 hover:underline mt-4 inline-block">Back to Shop</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      selectedColor: selectedColor,
    }, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000); // Reset after 2 seconds
  };

  const handleBuyNow = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      selectedColor: selectedColor,
    }, quantity);
    navigate('/cart');
  };

  return (
    <div className="bg-white font-body">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div>
            <div className="bg-gray-100 rounded-lg mb-4 overflow-hidden">
              <img src={selectedImage} alt={product.name} className="w-full h-auto object-cover aspect-square" />
            </div>
            <div className="grid grid-cols-5 gap-2">
              {product.images.map((img, index) => (
                <button 
                  key={index} 
                  onClick={() => setSelectedImage(img)}
                  className={`rounded-md overflow-hidden border-2 ${selectedImage === img ? 'border-pink-500' : 'border-transparent'}`}
                >
                  <img src={img} alt={`${product.name} view ${index + 1}`} className="w-full h-auto object-cover aspect-square" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 font-header">{product.name}</h1>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex items-center gap-2">
                <StarRating rating={product.rating} />
                <span className="text-gray-600">{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-gray-400">|</span>
              <a href="#reviews" className="text-gray-600 hover:underline">{product.reviewCount} Reviews</a>
            </div>
            <p className="text-3xl font-bold text-gray-800 mt-6">
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="line-through mr-4 text-gray-400 font-normal">${product.originalPrice.toFixed(2)}</span>
              )}
              ${product.price.toFixed(2)}
            </p>
            
            <div className="mt-8">
              <p className="font-semibold text-gray-800">Color: <span className="font-normal">{selectedColor}</span></p>
              <div className="flex gap-3 mt-3">
                {product.colors.map(color => (
                  <button 
                    key={color.name}
                    onClick={() => setSelectedColor(color.name)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor === color.name ? 'border-pink-500' : 'border-gray-300'}`}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 mt-8">
              <div className="flex items-center border border-gray-300 rounded-md">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="p-3 text-gray-600 hover:bg-gray-100 rounded-l-md"><Minus size={16} /></button>
                <span className="px-4 font-semibold w-16 text-center">{quantity}</span>
                <button onClick={() => setQuantity(q => q + 1)} className="p-3 text-gray-600 hover:bg-gray-100 rounded-r-md"><Plus size={16} /></button>
              </div>
            </div>
            
            <div className="flex flex-col gap-4 mt-4">
              <button 
                onClick={handleAddToCart} 
                className={`w-full flex items-center justify-center font-semibold py-3 px-6 rounded-md transition-all duration-300 ${addedToCart ? 'bg-green-500' : 'bg-pink-500 hover:bg-pink-600'} text-white`}
              >
                {addedToCart ? (
                  <>
                    <CheckCircle size={20} className="mr-2" />
                    Added to Cart!
                  </>
                ) : (
                  <>
                    <ShoppingCart size={20} className="mr-2" />
                    Add to Cart
                  </>
                )}
              </button>
              <button 
                onClick={handleBuyNow}
                className="w-full bg-gray-800 text-white font-semibold py-3 px-6 rounded-md hover:bg-gray-900 transition"
              >
                Buy It Now
              </button>
            </div>
            <div className="text-center mt-6">
              <Link to="/contact" className="text-pink-500 hover:text-pink-600 hover:underline font-body font-semibold transition-colors">
                Ask Sadie a question
              </Link>
            </div>
          </div>
        </div>

        {/* Description and Reviews */}
        <div className="mt-16 p-8 bg-white rounded-2xl shadow-lg">
          <div className="">
            <h3 className="text-xl font-bold pb-4 font-header">Product Description</h3>
          </div>
          <div className="mt-6 space-y-8">
            {Array.isArray(product.description) && product.description.map((block) => {
              if (block.type === 'text') {
                return (
                  <div
                    key={block.id}
                    className="prose lg:prose-lg max-w-none text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: block.content }}
                  />
                );
              }
              if (block.type === 'image' || block.type === 'gif') {
                return (
                  <div key={block.id}>
                    <img src={block.src} alt={block.alt} className="w-full h-auto rounded-lg shadow-md my-4" />
                  </div>
                );
              }
              return null;
            })}
          </div>
          <ul className="mt-6 space-y-2">
            {product.details.map((detail, i) => (
              <li key={i} className="flex items-center gap-3 text-gray-700">
                <CheckCircle size={18} className="text-green-500" />
                <span>{detail}</span>
              </li>
            ))}
          </ul>
        </div>

        <div id="reviews" className="mt-16 p-8 bg-white rounded-2xl shadow-lg">
          <div className="">
            <h3 className="text-xl font-bold pb-4 font-header">Written Reviews ({product.reviews.length})</h3>
          </div>
          <div className="mt-6 space-y-8">
            {product.reviews.map(review => (
              <div key={review.id}>
                <div className="flex items-center gap-2">
                  <StarRating rating={review.rating} />
                  <p className="font-semibold">{review.author}</p>
                </div>
                <p className="text-gray-500 text-sm mt-1">{new Date(review.date).toLocaleDateString()}</p>
                <p className="mt-3 text-gray-700">{review.text}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;
