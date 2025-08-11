import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Pagination, Navigation } from 'swiper/modules';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

interface GalleryProps {
  images: { src: string; alt: string; }[];
}

const Gallery: React.FC<GalleryProps> = ({ images }) => {
  return (
    <section id="gallery" className="py-16 lg:py-24 relative overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center bg-fixed"
        style={{
          backgroundImage: 'url(https://iili.io/FvM5YUg.jpg)'
        }}
      >
        <div className="absolute inset-0 bg-gray-800/70"></div>
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col items-center gap-8">
          <div className="text-white text-center max-w-3xl">
            <h2 className="text-3xl lg:text-5xl font-bold mb-6 leading-tight font-header">
              Sadie's Gallery
            </h2>
            <p className="text-xl text-white mb-8 leading-relaxed font-body">
              Take a peek into where the magic happens! From choosing the perfect yarn colors to putting the finishing touches on each creation, every step is filled with care and creativity.
            </p>
            <div>
              <button className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white px-8 py-4 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 font-body">
                See More Pictures
              </button>
            </div>
          </div>
          
          <div className="gallery-carousel w-full mt-8">
            <Swiper
              modules={[EffectCoverflow, Pagination, Navigation]}
              effect={'coverflow'}
              grabCursor={true}
              centeredSlides={true}
              loop={true}
              coverflowEffect={{
                rotate: 5,
                stretch: 50,
                depth: 200,
                modifier: 1,
                scale: 0.8,
                slideShadows: false,
              }}
              pagination={{ el: '.swiper-pagination', clickable: true }}
              navigation={{
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev',
              }}
              className="w-full"
              breakpoints={{
                320: {
                  slidesPerView: 1.5,
                },
                768: {
                  slidesPerView: 2.5,
                },
              }}
            >
              {images.map((image, index) => (
                <SwiperSlide key={index}>
                  <div className="w-full aspect-square rounded-lg overflow-hidden">
                    <img 
                      src={image.src} 
                      alt={image.alt} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            <div className="swiper-button-prev">
              <ChevronLeft size={32} className="text-gray-700" />
            </div>
            <div className="swiper-button-next">
              <ChevronRight size={32} className="text-gray-700" />
            </div>
            <div className="swiper-pagination"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Gallery;
