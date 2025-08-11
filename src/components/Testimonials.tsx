import React from 'react';
import { Star, MessageCircle } from 'lucide-react';

const Testimonials = () => {
  const placeholderTestimonials = [
    {
      id: 1,
      text: "My custom duck made my day—thank you Sadie!",
      author: "Happy Customer"
    },
    {
      id: 2,
      text: "Adorable, soft, and so special knowing it was handmade!",
      author: "Grateful Parent"
    },
    {
      id: 3,
      text: "The colors were perfect and the quality is amazing!",
      author: "Craft Lover"
    }
  ];

  return (
    <section className="py-16 lg:py-24 bg-gradient-to-br from-green-100 to-pink-100">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <img 
            src="https://iili.io/FvfDxQ2.png" 
            alt="Sadie's Crochet" 
            className="w-16 h-16 mx-auto mb-6"
          />
          <h2 className="text-3xl lg:text-5xl font-bold text-gray-900 mb-4 font-header">
            What People Are Saying
          </h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {placeholderTestimonials.map((testimonial) => (
            <div key={testimonial.id} className="bg-white/50 backdrop-blur-sm border border-white/60 rounded-2xl p-6 text-center hover:bg-white/70 transition-all duration-300 hover:scale-105 shadow-lg">
              <div className="flex justify-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-500 fill-current drop-shadow-sm stroke-gray-900 stroke-2" />
                ))}
              </div>
              <p className="text-gray-900 italic mb-4 text-lg font-body">"{testimonial.text}"</p>
              <p className="text-gray-900 font-medium font-body">- {testimonial.author}</p>
            </div>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-gray-900 mb-6 font-body">Have you received a creation from Sadie? We'd love to hear about it!</p>
          <button className="bg-pink-500 hover:bg-pink-600 text-gray-900 px-8 py-3 rounded-lg font-semibold transition-colors duration-200 font-body border-2 border-gray-900">
            Share Your Experience
          </button>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
