import React from 'react';
import Header from '../components/Header';
import Hero from '../components/Hero';
import About from './About';
import Products from '../components/Products';
import HowItWorks from '../components/HowItWorks';
import Gallery from '../components/Gallery';
import Testimonials from '../components/Testimonials';
import Support from '../components/Support';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';
import { Product } from '../types';

interface HomeProps {
  galleryImages: { src: string; alt: string; }[];
  products: Product[];
}

const Home: React.FC<HomeProps> = ({ galleryImages = [], products = [] }) => {
  const featuredProducts = products.filter(p => p.showOnHomepage);

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <Hero />
      <About />
      <Products products={featuredProducts} />
      <HowItWorks />
      <Gallery images={galleryImages} />
      <Testimonials />
      <Support />
      <FAQ />
      <Footer />
    </div>
  );
}

export default Home;
