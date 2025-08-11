import React, { useState, useEffect } from 'react';
    import { Routes, Route, Navigate } from 'react-router-dom';
    import Home from './pages/Home';
    import Shop from './pages/Shop';
    import ProductDetail from './pages/ProductDetail';
    import About from './pages/About';
    import Contact from './pages/Contact';
    import Login from './pages/Login';
    import AdminLogin from './pages/AdminLogin';
    import Cart from './pages/Cart';
    import Success from './pages/Success';
    import Orders from './pages/Orders';
    import { AuthProvider } from './contexts/AuthContext';
    import { CartProvider } from './contexts/CartContext';
    import ProtectedRoute from './components/ProtectedRoute';
    import { supabase } from './lib/supabaseClient';
    import { Product, GalleryImage } from './types';
    import AdminLayout from './components/AdminLayout';
    import AdminDashboard from './pages/AdminDashboard';
    import AdminProducts from './pages/AdminProducts';
    import AdminGallery from './pages/AdminGallery';
    import AdminOrders from './pages/AdminOrders';

    const App: React.FC = () => {
      const [products, setProducts] = useState<Product[]>([]);
      const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
      const [loading, setLoading] = useState(true);

      useEffect(() => {
        const fetchData = async () => {
          setLoading(true);
          
          const [productsResponse, galleryResponse] = await Promise.all([
            supabase
              .from('products')
              .select('*')
              .order('created_at', { ascending: false }),
            supabase
              .from('gallery')
              .select('*')
              .order('position', { ascending: true, nullsFirst: false })
          ]);

          if (productsResponse.error) {
            console.error('Error fetching products:', productsResponse.error);
          } else {
            setProducts(productsResponse.data || []);
          }

          if (galleryResponse.error) {
            console.error('Error fetching gallery images:', galleryResponse.error);
          } else {
            setGalleryImages(galleryResponse.data || []);
          }

          setLoading(false);
        };

        fetchData();
      }, []);

      if (loading) {
        return <div className="flex justify-center items-center h-screen bg-gray-100 text-gray-500">Loading Sadie's Friends...</div>;
      }

      return (
        <AuthProvider>
          <CartProvider>
            <Routes>
              <Route path="/" element={<Home products={products} galleryImages={galleryImages} />} />
              <Route path="/shop" element={<Shop products={products} />} />
              <Route path="/product/:id" element={<ProductDetail products={products} />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/success" element={<Success />} />
              <Route path="/orders" element={<Orders />} />
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute>
                    <AdminLayout products={products} setProducts={setProducts} />
                  </ProtectedRoute>
                } 
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="gallery" element={<AdminGallery />} />
              </Route>
            </Routes>
          </CartProvider>
        </AuthProvider>
      );
    };

    export default App;
