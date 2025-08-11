import React, { useState } from 'react';
    import { Link } from 'react-router-dom';
    import { supabase } from '../lib/supabaseClient';
    import Header from '../components/Header';
    import Footer from '../components/Footer';
    import { Loader2, Package, AlertCircle, Search, Send } from 'lucide-react';

    interface OrderItem {
      quantity: number;
      color: string;
      products: {
        name: string;
        images: string[];
      } | null;
    }

    interface Order {
      id: string;
      created_at: string;
      total_price: number;
      status: string;
      order_items: OrderItem[];
    }

    const Orders: React.FC = () => {
      const [email, setEmail] = useState('');
      const [orderId, setOrderId] = useState('');
      const [order, setOrder] = useState<Order | null>(null);
      const [loading, setLoading] = useState(false);
      const [error, setError] = useState<string | null>(null);
      const [searched, setSearched] = useState(false);

      const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setOrder(null);
        setSearched(true);

        try {
          const { data, error: functionError } = await supabase.functions.invoke('order-lookup', {
            body: { email, orderId },
          });

          if (functionError) {
            const errorMessage = (functionError as any).context?.json?.error || 'Could not find your order. Please check the details and try again.';
            throw new Error(errorMessage);
          }
          
          setOrder(data as Order);

        } catch (e: any) {
          setError(e.message);
        } finally {
          setLoading(false);
        }
      };

      const renderResult = () => {
        if (loading) {
          return (
            <div className="text-center py-20">
              <Loader2 size={48} className="mx-auto animate-spin text-pink-500" />
              <p className="mt-4 text-gray-600">Searching for your order...</p>
            </div>
          );
        }

        if (error) {
          return (
            <div className="text-center py-10 mt-8 bg-red-50 text-red-700 rounded-lg">
              <AlertCircle size={40} className="mx-auto" />
              <p className="mt-4 font-semibold">{error}</p>
            </div>
          );
        }

        if (order) {
          return (
            <div className="mt-8 bg-white p-6 rounded-lg shadow-md animate-fade-in">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Order Details</h2>
              <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b pb-4 mb-4">
                <div>
                  <p className="text-sm text-gray-500">Order Placed</p>
                  <p className="font-semibold text-gray-800">{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total</p>
                  <p className="font-semibold text-gray-800">${order.total_price.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Order ID</p>
                  <p className="font-mono text-sm text-gray-600">#{order.id.split('-')[0]}</p>
                </div>
                <div className="mt-4 sm:mt-0">
                  <span className={`px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800`}>
                    {order.status}
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                {order.order_items.map((item, index) => (
                  <div key={index} className="flex gap-4 items-center">
                    <img 
                      src={item.products?.images?.[0] || 'https://placehold.co/100x100/ffcdc9/3a3a3a?text=Sadie'} 
                      alt={item.products?.name} 
                      className="w-20 h-20 object-cover rounded-md"
                    />
                    <div>
                      <p className="font-bold text-gray-800">{item.products?.name}</p>
                      <p className="text-sm text-gray-500">Color: {item.color}</p>
                      <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }
        
        if (searched) {
           return (
            <div className="text-center py-10 mt-8 bg-yellow-50 text-yellow-800 rounded-lg">
              <Package size={40} className="mx-auto" />
              <p className="mt-4 font-semibold">Order not found.</p>
              <p className="mt-1 text-sm">Please double-check your email and Order ID.</p>
            </div>
          );
        }

        return null;
      };

      return (
        <div className="bg-gray-50 min-h-screen flex flex-col font-body">
          <Header />
          <main className="flex-grow container mx-auto px-4 py-12">
            <div className="max-w-2xl mx-auto">
              <div className="text-center">
                <Search size={48} className="mx-auto text-pink-400" />
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 font-header mt-4">Find Your Order</h1>
                <p className="mt-2 text-gray-600">Enter the email address you used for your purchase and your Order ID.</p>
              </div>
              
              <form onSubmit={handleSearch} className="mt-8 bg-white p-8 rounded-lg shadow-lg space-y-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label htmlFor="orderId" className="block text-sm font-medium text-gray-700">Order ID</label>
                  <input
                    type="text"
                    id="orderId"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    required
                    className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500"
                    placeholder="e.g., f8b4c2a1"
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full flex justify-center items-center bg-pink-500 text-white font-semibold py-3 px-6 rounded-md hover:bg-pink-600 transition disabled:bg-pink-300"
                >
                  {loading ? <Loader2 className="animate-spin" /> : 'Find My Order'}
                </button>
              </form>

              {renderResult()}
            </div>
          </main>
          <Footer />
        </div>
      );
    };

    export default Orders;
