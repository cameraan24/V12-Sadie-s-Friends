import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Hero = () => {
  const navigate = useNavigate();

  const handleNavigateToShop = () => {
    navigate('/shop');
  };

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-100 via-pink-100 to-green-100"></div>
      {/* Remove bottom padding from container to allow image to sit at the bottom */}
      <div className="container mx-auto px-4 pt-16 lg:pt-24 relative">
        {/* Align items to the bottom on large screens, but override for text */}
        <div className="flex flex-col lg:flex-row items-center lg:items-end gap-12">
          
          {/* Left side: Text content. Vertically centered on large screens. */}
          <div className="flex-1 text-center lg:text-left lg:self-center z-10">
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight font-header flex flex-wrap items-center gap-x-3 justify-center lg:justify-start">
              <span>Hi, I'm Sadie—and I love to</span>
              <img src="\crochet.png" alt="crochet!" className="h-32 lg:h-40" />
            </h1>
            
            <p className="text-xl text-gray-900 mb-8 leading-relaxed font-body">
              Custom crocheted ducks and cuddly friends, made just for you.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button 
                onClick={handleNavigateToShop}
                className="bg-pink-500 hover:bg-pink-600 text-gray-900 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl font-body border-2 border-gray-900">
                Shop Ducks &amp; Animals
              </button>
              <button 
                onClick={handleNavigateToShop}
                className="bg-green-500 hover:bg-green-600 text-gray-900 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 flex items-center justify-center group font-body border-2 border-gray-900">
                Design Your Own
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-200" />
              </button>
            </div>
          </div>
          
          {/* Right side: Image content, remains aligned to the bottom */}
          <div className="flex-1">
            <img 
              src="https://iili.io/FvfZAnS.png" 
              alt="Sadie, the crochet artist" 
              className="w-full max-w-lg mx-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
