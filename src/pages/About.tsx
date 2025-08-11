import React from 'react';
import { Heart, Palette, Trophy, Users } from 'lucide-react';

const About = () => {
  return (
    <section id="about" className="py-16 lg:py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-5xl font-bold text-gray-900 mb-4 font-header">
            Meet Sadie: The Duck-Maker Behind the Yarn
          </h2>
          <p className="text-xl text-gray-900 max-w-3xl mx-auto leading-relaxed font-body">
            Every stitch tells a story, and Sadie's got plenty to tell!
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-12 h-12 bg-pink-500 rounded-lg flex items-center justify-center border-2 border-gray-900 shadow-lg">
                <Heart className="w-6 h-6 text-gray-900" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2 font-header">Started at School</h3>
                <p className="text-gray-900 font-body">Sadie discovered her love for crocheting at a middle school club, where her passion for creating cute animals first began!</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center border-2 border-gray-900 shadow-lg">
                <Palette className="w-6 h-6 text-gray-900" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2 font-header">30+ Colors Available</h3>
                <p className="text-gray-900 font-body">Ducks are her specialty, but Sadie creates all kinds of animals using her rainbow collection of yarn colors—pick your favorite combo!</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-12 h-12 bg-brown-500 rounded-lg flex items-center justify-center border-2 border-gray-900 shadow-lg">
                <Trophy className="w-6 h-6 text-gray-900" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2 font-header">Creative Problem Solver</h3>
                <p className="text-gray-900 font-body">She tweaks patterns and sometimes invents her own designs. When she's not crocheting, you'll find her running cross country and track!</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center border-2 border-gray-900 shadow-lg">
                <Users className="w-6 h-6 text-gray-900" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2 font-header">Family Supported</h3>
                <p className="text-gray-900 font-body">Her older brother helped build this website to support her hobby and share her amazing crochet creations with the world!</p>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              <img 
                src="https://iili.io/FvMa9Ra.jpg" 
                alt="Close-up of a yellow crocheted duck" 
                className="rounded-2xl shadow-lg hover:scale-105 transition-transform duration-300 w-full h-[450px] object-cover"
              />
              <img 
                src="https://iili.io/FvMYHn2.jpg" 
                alt="Collection of colorful crocheted animals" 
                className="rounded-2xl shadow-lg hover:scale-105 transition-transform duration-300 mt-8 w-full h-[450px] object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
