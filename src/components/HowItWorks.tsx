import React from 'react';
import { Search, Palette, Package, Heart } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      number: 1,
      icon: Search,
      title: "Pick Your Animal",
      description: "Choose from ducks (the most popular!), turtles, or surprise me with something new!"
    },
    {
      number: 2,
      icon: Palette,
      title: "Choose Colors",
      description: "Pick from 30+ yarn colors—Sadie can mix & match any combo you dream up!"
    },
    {
      number: 3,
      icon: Package,
      title: "Get It Shipped",
      description: "Your handcrafted buddy gets shipped with care, ready to bring joy to your day!"
    }
  ];

  return (
    <section id="how-it-works" className="py-16 lg:py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-5xl font-bold text-gray-900 mb-4 font-header">
            How It Works
          </h2>
          <p className="text-xl text-gray-900 max-w-2xl mx-auto font-body">
            Getting your custom crochet buddy is as easy as 1, 2, 3!
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => (
            <div key={step.number} className="text-center relative">
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-1/2 translate-x-6 w-[330px] md:w-[390px] lg:w-[450px] h-0.5 bg-gradient-to-r from-pink-500 to-green-500 z-0"></div>
              )}
              
              <div className="relative bg-gradient-to-br from-pink-500 to-green-500 w-32 h-32 rounded-full mx-auto mb-6 flex items-center justify-center group hover:scale-110 transition-transform duration-300 z-10">
                <div className="absolute inset-2 bg-white rounded-full shadow-lg flex items-center justify-center">
                  <step.icon className="w-12 h-12 text-gray-900 group-hover:text-gray-900 transition-colors duration-300" />
                </div>
                <div className="absolute -top-2 -right-2 bg-pink-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                  {step.number}
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 mb-3 font-header">{step.title}</h3>
              <p className="text-gray-900 leading-relaxed font-body">{step.description}</p>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-br from-pink-500 to-green-500 rounded-2xl p-12 max-w-4xl mx-auto shadow-xl">
            <p className="text-lg text-gray-900 font-medium font-body">
              "Every order helps Sadie keep crafting, learning, and literally running (she's on the track team!)" <br />- <b>Sadie's Mom</b>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
