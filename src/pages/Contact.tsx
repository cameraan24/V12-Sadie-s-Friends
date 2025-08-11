import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ContactForm from '../components/ContactForm';

const Contact = () => {
  return (
    <div className="bg-yellow-50">
      <Header />
      <main className="py-16 sm:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 font-header">Get in Touch</h1>
            <p className="mt-4 text-lg text-gray-600 font-body">
              Have a question, a custom request, or just want to say hello?
              <br />
              Sadie would love to hear from you!
            </p>
          </div>

          <div className="mt-12 max-w-2xl mx-auto">
            <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-lg">
              <ContactForm />
            </div>
          </div>
          
          <div className="mt-16 text-center">
            <img 
              src="https://iili.io/FvfD8GI.png" 
              alt="Sadie's Crochet Mascot" 
              className="h-24 w-auto mx-auto"
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Contact;
