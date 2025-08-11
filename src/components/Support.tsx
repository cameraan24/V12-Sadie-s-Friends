import React from 'react';
import { Gift, Heart, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Support = () => {
  const navigate = useNavigate();

  const handleNavigateToShop = () => {
    navigate('/shop');
  };

  return (
    <section id="support" className="py-16 lg:py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl lg:text-5xl font-bold text-gray-900 mb-6 font-header">
            Support Sadie's Crafting
          </h2>
          <p className="text-xl text-gray-900 mb-8 leading-relaxed font-body">
            Want to help Sadie keep making crochet animals? Every bit helps her buy new yarn, hooks, and materials!
          </p>
          
          <div className="bg-gradient-to-br from-yellow-500 to-pink-500 rounded-3xl p-8 lg:p-12 mb-8">
            <div className="grid md:grid-cols-3 gap-8 mb-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-pink-500 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-gray-900 shadow-lg">
                  <Heart className="w-8 h-8 text-gray-900" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 font-header">Buy New Yarn</h3>
                <p className="text-gray-900 font-body">Help expand Sadie's color collection for even more custom options!</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-gray-900 shadow-lg">
                  <Sparkles className="w-8 h-8 text-gray-900" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 font-header">New Supplies</h3>
                <p className="text-gray-900 font-body">Support purchasing crochet hooks, stuffing, and safety eyes.</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-brown-500 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-gray-900 shadow-lg">
                  <Gift className="w-8 h-8 text-gray-900" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 font-header">Keep Creating</h3>
                <p className="text-gray-900 font-body">Every donation helps Sadie continue her crafting journey!</p>
              </div>
            </div>
            
            <button 
              onClick={handleNavigateToShop}
              className="bg-pink-500 hover:bg-pink-600 text-gray-900 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg font-body border-2 border-gray-900">
              Support Sadie's Crafting
            </button>
          </div>
          
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 font-header">Other Ways to Support:</h3>
            <ul className="space-y-3 text-gray-900 font-body inline-block text-left">
              <li className="flex items-start">
                <div className="w-2 h-2 bg-pink-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                <span>Share Sadie's creations on social media with #SadiesDucks</span>
              </li>
              <li className="flex items-start">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                <span>Tell friends and family about her custom crochet animals</span>
              </li>
              <li className="flex items-start">
                <div className="w-2 h-2 bg-brown-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                <span>Leave a review when you receive your handmade buddy</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Support;
