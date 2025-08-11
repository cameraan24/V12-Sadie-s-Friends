import React, { useState, useEffect } from 'react';
    import { NavLink, Outlet, Link, useNavigate, useOutletContext } from 'react-router-dom';
    import { LayoutDashboard, Package, ImageIcon, LogOut, Home, ShoppingCart } from 'lucide-react';
    import { supabase } from '../lib/supabaseClient';
    import { useAuth } from '../contexts/AuthContext';
    import { Product, GalleryImage } from '../types';

    interface AdminLayoutProps {
      products: Product[];
      setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
    }

    interface AdminContextType {
      products: Product[];
      setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
      galleryImages: GalleryImage[];
      refetchGallery: () => void;
    }

    export const useAdminContext = () => useOutletContext<AdminContextType>();

    const AdminLayout: React.FC<AdminLayoutProps> = ({ products, setProducts }) => {
      const navigate = useNavigate();
      const { user } = useAuth();
      const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);

      const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
        `flex items-center px-4 py-3 text-gray-700 rounded-lg transition-colors duration-200 ${
          isActive ? 'bg-pink-500 text-white shadow-md' : 'hover:bg-pink-100'
        }`;

      const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
      };

      const fetchGallery = async () => {
        const { data, error } = await supabase
          .from('gallery')
          .select('*')
          .order('position', { ascending: true });
        
        if (error) {
          console.error('Error fetching gallery images:', error);
        } else {
          setGalleryImages(data || []);
        }
      };

      useEffect(() => {
        fetchGallery();
      }, []);

      return (
        <div className="flex h-screen bg-gray-50 font-body">
          {/* Sidebar */}
          <aside className="w-64 flex-shrink-0 bg-white border-r flex flex-col p-4">
            <div className="text-2xl font-bold text-pink-500 font-header mb-8">Sadie's Shop</div>
            <nav className="flex-grow space-y-2">
              <NavLink to="/admin/dashboard" className={navLinkClasses}>
                <LayoutDashboard className="w-5 h-5 mr-3" />
                Dashboard
              </NavLink>
              <NavLink to="/admin/products" className={navLinkClasses}>
                <Package className="w-5 h-5 mr-3" />
                Products
              </NavLink>
              <NavLink to="/admin/orders" className={navLinkClasses}>
                <ShoppingCart className="w-5 h-5 mr-3" />
                Orders
              </NavLink>
              <NavLink to="/admin/gallery" className={navLinkClasses}>
                <ImageIcon className="w-5 h-5 mr-3" />
                Gallery
              </NavLink>
            </nav>
            <div className="space-y-2">
              <Link to="/" className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-gray-100">
                <Home className="w-5 h-5 mr-3" />
                Back to Home
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-gray-100"
              >
                <LogOut className="w-5 h-5 mr-3" />
                Logout
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 flex flex-col">
             <header className="bg-white shadow-sm border-b sticky top-0 z-10">
              <div className="p-4 flex justify-end items-center max-w-7xl mx-auto">
                <span className="text-sm text-gray-600">Welcome, {user?.email}</span>
              </div>
            </header>
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10">
              <Outlet context={{ products, setProducts, galleryImages, refetchGallery: fetchGallery }} />
            </div>
          </main>
        </div>
      );
    };

    export default AdminLayout;
