import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Instagram, Youtube, Mail, Share2 } from 'lucide-react';
import TiktokIcon from './icons/TiktokIcon';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <img 
                src="https://iili.io/FvfD8GI.png" 
                alt="Sadie's Crochet" 
                className="h-10 w-auto"
              />
            </div>
            <p className="text-white leading-relaxed">
            <span className="text-white leading-relaxed font-body">
              Handcrafted crochet animals made with love by a passionate middle schooler who dreams in yarn colors!
            </span>
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold text-lg mb-4 text-white font-header">Quick Links</h4>
            <ul className="space-y-2">
              <li><a href="#about" className="text-white hover:text-pink-500 transition-colors duration-200 font-body">About Sadie</a></li>
              <li><a href="#shop" className="text-white hover:text-pink-500 transition-colors duration-200 font-body">Shop Animals</a></li>
              <li><a href="#how-it-works" className="text-white hover:text-pink-500 transition-colors duration-200 font-body">How It Works</a></li>
              <li><a href="#support" className="text-white hover:text-pink-500 transition-colors duration-200 font-body">Support Sadie</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-lg mb-4 text-white font-header">Get in Touch</h4>
            <ul className="space-y-2">
              <li className="flex items-center text-white font-body">
                <Mail className="w-4 h-4 mr-2" />
                hello@sadiescrochet.com
              </li>
              <li className="text-white font-body">Response time: 1-2 days</li>
              <li className="text-white font-body">(Sadie checks after school!)</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-lg mb-4 text-white font-header">Share Your Buddy</h4>
            <p className="text-white mb-4 font-body">Got a creation from Sadie? Share it with the world!</p>
            <div className="flex space-x-3">
              <button className="bg-pink-500 hover:bg-pink-600 p-2 rounded-lg transition-colors duration-200">
                <Instagram className="w-5 h-5 text-gray-900" />
              </button>
              <button className="bg-green-500 hover:bg-green-600 p-2 rounded-lg transition-colors duration-200">
                <Youtube className="w-5 h-5 text-gray-900" />
              </button>
              <button className="bg-yellow-400 hover:bg-yellow-500 p-2 rounded-lg transition-colors duration-200">
                <TiktokIcon className="w-5 h-5 text-gray-900" />
              </button>
              <button className="bg-brown-500 hover:bg-brown-600 p-2 rounded-lg transition-colors duration-200">
                <Share2 className="w-5 h-5 text-gray-900" />
              </button>
            </div>
            <p className="text-sm text-pink-500 mt-3 font-medium font-body">#SadiesDucks</p>
          </div>
        </div>
        
        <div className="border-t border-gray-700 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-center md:text-left mb-4 md:mb-0">
              <p className="text-white text-sm font-body">
                <Link to="/admin" className="cursor-pointer hover:text-pink-500 transition-colors duration-200">
                  © 2024 Sadie's Crochet.
                </Link>
              </p>
            </div>
            
            <div className="text-center">
              <p className="text-sm font-body">
                <span className="text-white">Made with love and lots of yarn. </span>
                <span className="text-pink-500 font-medium">Thanks for visiting!</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
