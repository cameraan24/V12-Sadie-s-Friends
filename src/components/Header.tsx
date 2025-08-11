import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ShoppingCart } from 'lucide-react';
import { useCart } from '../contexts/CartContext';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { cartCount } = useCart();

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    if (window.location.pathname === '/') {
      e.preventDefault();
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    }
    setIsMenuOpen(false);
  };

  const NavLinks = () => (
    <>
      <a href="/#about" onClick={(e) => handleNavClick(e, 'about')} className="text-gray-900 hover:text-pink-500 transition-colors duration-200 font-medium font-body cursor-pointer">About Sadie</a>
      <Link to="/shop" onClick={() => setIsMenuOpen(false)} className="text-gray-900 hover:text-pink-500 transition-colors duration-200 font-medium font-body cursor-pointer">Shop</Link>
      <a href="/#how-it-works" onClick={(e) => handleNavClick(e, 'how-it-works')} className="text-gray-900 hover:text-pink-500 transition-colors duration-200 font-medium font-body cursor-pointer">How It Works</a>
      <a href="/#gallery" onClick={(e) => handleNavClick(e, 'gallery')} className="text-gray-900 hover:text-pink-500 transition-colors duration-200 font-medium font-body cursor-pointer">Gallery</a>
      <Link to="/contact" onClick={() => setIsMenuOpen(false)} className="text-gray-900 hover:text-pink-500 transition-colors duration-200 font-medium font-body cursor-pointer">Contact</Link>
      <a href="/#support" onClick={(e) => handleNavClick(e, 'support')} className="text-gray-900 hover:text-pink-500 transition-colors duration-200 font-medium font-body cursor-pointer">Support</a>
    </>
  );

  return (
    <header className="bg-white/95 backdrop-blur-sm sticky top-0 z-50 shadow-sm border-b border-pink-500">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2">
            <img 
              src="https://iili.io/FvfD8GI.png" 
              alt="Sadie's Crochet" 
              className="h-12 w-auto"
            />
          </Link>
          
          <nav className="hidden md:flex items-center space-x-8">
            <NavLinks />
            <Link to="/cart" className="relative text-gray-900 hover:text-pink-500 transition-colors duration-200">
              <ShoppingCart />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-pink-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>
          </nav>
          
          <div className="md:hidden flex items-center gap-4">
            <Link to="/cart" className="relative text-gray-900 hover:text-pink-500 transition-colors duration-200">
              <ShoppingCart />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-pink-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              className="text-gray-900 hover:text-pink-500 transition-colors duration-200"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        
        {isMenuOpen && (
          <nav className="md:hidden mt-4 pb-4 border-t border-pink-500 pt-4">
            <div className="flex flex-col space-y-4">
              <NavLinks />
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
