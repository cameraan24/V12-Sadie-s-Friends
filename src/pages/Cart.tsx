import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Minus, Plus, Trash2, ShoppingBag, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const Cart: React.FC = () => {
  const { cartItems, updateQuantity, removeFromCart, totalPrice, cartCount } = useCart();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleCheckout = async () => {
    setIsLoading(true);
    setMessage(null);

    const itemsForCheckout = cartItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      color: item.color,
    }));

    try {
      const { data, error: functionError } = await supabase.functions.invoke('checkout', {
        body: { cartItems: itemsForCheckout },
      });

      if (functionError) {
        let detailedError = functionError.message;
        if (functionError.context && typeof functionError.context.json === 'function') {
            try {
                const errorBody = await functionError.context.json();
                if (errorBody.error) {
                    detailedError = errorBody.error;
                }
            } catch (e) {
                // Could not parse, stick with original message
            }
        }
        throw new Error(detailedError);
      }

      if (data && data.url) {
        // SUCCESS! Redirecting to Stripe.
        window.location.href = data.url;
      } else {
        throw new Error(data?.error || 'Checkout failed: The response did not contain a redirect URL.');
      }

    } catch (err: any) {
      setMessage(`Checkout failed: ${err.message}`);
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col font-body">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 font-header mb-8">Your Shopping Cart</h1>
        
        {cartCount === 0 ? (
          <div className="text-center py-20 bg-white rounded-lg shadow">
            <ShoppingBag size={64} className="mx-auto text-gray-300" />
            <h2 className="mt-6 text-2xl font-semibold text-gray-800">Your cart is empty</h2>
            <p className="mt-2 text-gray-500">Looks like you haven't added anything to your cart yet.</p>
            <Link to="/shop" className="mt-6 inline-block bg-pink-500 text-white font-semibold py-3 px-8 rounded-md hover:bg-pink-600 transition">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 bg-white rounded-lg shadow p-6 space-y-6">
              {cartItems.map(item => (
                <div key={item.id} className="flex flex-col sm:flex-row gap-6 border-b pb-6 last:border-b-0">
                  <img src={item.image} alt={item.name} className="w-full sm:w-32 h-32 object-cover rounded-md flex-shrink-0" />
                  <div className="flex-grow flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{item.name}</h3>
                      <p className="text-sm text-gray-500">Color: {item.color}</p>
                      <p className="text-md font-semibold text-gray-900 mt-2">${item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border border-gray-300 rounded-md">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-l-md"><Minus size={16} /></button>
                        <span className="px-4 font-semibold text-center w-12">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-r-md"><Plus size={16} /></button>
                      </div>
                      <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:text-red-700 transition-colors p-2 rounded-full hover:bg-red-50">
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow p-6 sticky top-28">
                <h2 className="text-xl font-bold text-gray-900 font-header border-b pb-4">Order Summary</h2>
                <div className="space-y-4 mt-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal ({cartCount} items)</span>
                    <span className="font-semibold">${totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-semibold text-green-600">FREE</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-4 mt-4">
                    <span>Total</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
                <button 
                  onClick={handleCheckout}
                  disabled={isLoading}
                  className="w-full mt-6 bg-pink-500 text-white font-semibold py-3 rounded-md hover:bg-pink-600 transition shadow-md hover:shadow-lg flex items-center justify-center disabled:bg-pink-300"
                >
                  {isLoading ? <Loader2 className="animate-spin mr-2" size={20} /> : null}
                  {isLoading ? 'Processing...' : 'Proceed to Checkout'}
                </button>
                
                {message && (
                  <p className="text-sm mt-3 text-center p-2 rounded-md bg-red-50 text-red-600">
                    {message}
                  </p>
                )}

                <p className="text-xs text-gray-500 mt-4 text-center">
                  Shipping & taxes calculated at checkout.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Cart;
