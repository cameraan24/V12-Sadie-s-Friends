import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { CheckCircle, ShoppingBag, FileText, Copy } from 'lucide-react';

const Success: React.FC = () => {
  const { clearCart } = useCart();
  const [searchParams] = useSearchParams();
  const [copied, setCopied] = useState(false);
  
  // 1. Get the order_id from the URL.
  const orderId = searchParams.get('order_id');
  const sessionId = searchParams.get('session_id'); // Stripe appends this automatically.

  useEffect(() => {
    // 2. Clear the cart now that checkout is complete.
    if (sessionId) {
      clearCart();
    }
  }, [sessionId, clearCart]);

  // 3. Create the short, user-friendly version of the ID.
  const shortOrderId = orderId ? orderId.substring(0, 8).toUpperCase() : null;

  const copyToClipboard = () => {
    if (shortOrderId) {
      navigator.clipboard.writeText(shortOrderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-gradient-to-br from-pink-100 to-green-100 min-h-screen flex flex-col font-body">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-12 flex items-center justify-center">
        <div className="text-center bg-white p-8 sm:p-10 rounded-2xl shadow-xl max-w-lg animate-fade-in">
          <CheckCircle size={80} className="mx-auto text-green-500" />
          <h1 className="mt-6 text-3xl md:text-4xl font-bold text-gray-900 font-header">Thank You!</h1>
          <p className="mt-4 text-lg text-gray-600">
            Your order has been placed successfully.
          </p>
          
          {/* 4. Display the Order ID to the customer. */}
          {shortOrderId && (
            <div className="mt-6 bg-pink-50 p-4 rounded-lg border border-pink-200">
              <p className="text-sm text-pink-800 font-semibold">Your Order ID is:</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <p className="text-2xl font-mono font-bold text-pink-600 tracking-wider">{shortOrderId}</p>
                <button 
                  onClick={copyToClipboard} 
                  className="relative p-2 text-gray-500 hover:text-gray-800 transition"
                  aria-label="Copy Order ID"
                >
                  <Copy size={20} />
                  {copied && (
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded-md">
                      Copied!
                    </span>
                  )}
                </button>
              </div>
              <p className="mt-3 text-xs text-gray-500">You'll need this and your email to check your order status.</p>
            </div>
          )}

          <p className="mt-6 text-gray-500">
            We're preparing your order and will send a confirmation email shortly.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/shop" className="inline-flex items-center justify-center bg-pink-500 text-white font-semibold py-3 px-6 rounded-md hover:bg-pink-600 transition">
              <ShoppingBag size={20} className="mr-2" />
              Continue Shopping
            </Link>
            <Link to="/orders" className="inline-flex items-center justify-center bg-gray-200 text-gray-800 font-semibold py-3 px-6 rounded-md hover:bg-gray-300 transition">
              <FileText size={20} className="mr-2" />
              Check Order Status
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Success;
