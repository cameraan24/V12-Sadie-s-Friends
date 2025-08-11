import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: "Can I choose my own colors?",
      answer: "Yes! Sadie has over 30 yarn colors. Pick your favorite combo for a one-of-a-kind animal. You can choose from soft pastels to bright, vibrant colors!"
    },
    {
      question: "How long does it take?",
      answer: "Usually just a few days to crochet and ship your new buddy. Sadie works on orders after school and on weekends, so your custom creation will be ready soon!"
    },
    {
      question: "Are these safe for kids?",
      answer: "Sadie crochets in a pet-free, smoke-free home using high-quality materials. Small parts like safety eyes may not be suitable for babies under 3 years old."
    },
    {
      question: "What kinds of animals can I order?",
      answer: "Ducks are Sadie's specialty, but she also makes turtles and is always trying new designs! Feel free to ask about custom requests—she loves a creative challenge!"
    },
    {
      question: "How much do custom animals cost?",
      answer: "Prices range from $25-$30 depending on the animal and complexity. Custom colors don't cost extra—that's part of the fun of handmade!"
    },
    {
      question: "Do you ship everywhere?",
      answer: "Currently shipping within the US! Sadie packages each animal with care to make sure your buddy arrives safely at your door."
    }
  ];

  return (
    <section className="py-16 lg:py-24 bg-gradient-to-br from-pink-100 to-green-100">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <img 
            src="https://iili.io/FvfDxQ2.png" 
            alt="Sadie's Crochet" 
            className="w-16 h-16 mx-auto mb-6"
          />
          <h2 className="text-3xl lg:text-5xl font-bold text-gray-900 mb-4 font-header">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-gray-900 max-w-2xl mx-auto font-body">
            Got questions? Here are the answers to what people ask most!
          </p>
        </div>
        
        <div className="max-w-3xl mx-auto">
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <button
                  className="w-full px-6 py-6 text-left flex justify-between items-center hover:bg-gray-50 transition-colors duration-200"
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                >
                  <h3 className="font-semibold text-gray-900 text-lg pr-4 font-header">{faq.question}</h3>
                  {openIndex === index ? (
                    <ChevronUp className="w-5 h-5 text-pink-500 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-pink-500 flex-shrink-0" />
                  )}
                </button>
                
                <div
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    openIndex === index ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="px-6 pb-6 text-gray-900 leading-relaxed font-body">{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <p className="text-gray-900 mb-6 font-body">Still have questions? Sadie would love to help!</p>
            <button className="bg-pink-500 hover:bg-pink-600 text-gray-900 px-8 py-3 rounded-lg font-semibold transition-colors duration-200 font-body border-2 border-gray-900">
              Ask Sadie a Question
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
