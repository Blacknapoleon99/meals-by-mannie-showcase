import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

const slides = [
  {
    id: 1,
    image: '/assets/hero-slide-1.jpg',
    title: "The Healthiest Meals You'll Crave",
    subtitle: "Ready in 2 minutes",
    description: "Save time, money, and energy. Enjoy fresh, ready-to-eat meals delivered to your door.",
    cta: "Get Started Today"
  },
  {
    id: 2,
    image: '/assets/hero-slide-2.jpg',
    title: "Chef-Prepared, Nutrition-Approved",
    subtitle: "Premium ingredients",
    description: "Every meal is crafted by professional chefs using the finest, freshest ingredients.",
    cta: "View This Week's Menu"
  },
  {
    id: 3,
    image: '/assets/hero-slide-3.jpg',
    title: "Gourmet Meals Made Simple",
    subtitle: "Restaurant quality",
    description: "Experience fine dining at home with our expertly prepared, restaurant-quality meals.",
    cta: "Choose Your Plan"
  },
  {
    id: 4,
    image: '/assets/ManieMeals Steak Rib.jpg',
    title: "Steak Rib Feast",
    subtitle: "Juicy, tender, unforgettable",
    description: "Indulge in our chef's signature steak rib, perfectly cooked and ready to enjoy.",
    cta: "Order the Steak Rib"
  }
];

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <section className="relative h-[70vh] min-h-[600px] max-h-[800px] overflow-hidden">
      {/* Slides */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${slide.image})` }}
          />
          <div className="absolute inset-0 bg-hero-gradient" />
          
          {/* Content */}
          <div className="relative h-full flex items-center">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <div className="max-w-2xl">
                <div className="space-y-4">
                  <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">
                  {slide.title}
                  </h1>
                  <p className="text-2xl md:text-3xl font-medium italic text-secondary">
                    {slide.subtitle}
                  </p>
                  <p className="text-xl md:text-2xl text-white/90 leading-relaxed">
                  {slide.description}
                </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 mt-8">
                  <Link href="/auth">
                  <Button variant="hero" size="xl" className="group">
                    {slide.cta}
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                  </Link>
                  <Link href="/menu">
                  <Button variant="outline" size="xl" className="bg-white/10 border-white/30 text-white hover:bg-white/20 backdrop-blur-sm">
                    Learn More
                  </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-3 rounded-full transition-all duration-200 z-10"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-3 rounded-full transition-all duration-200 z-10"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-3 z-10">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide 
                ? 'bg-white shadow-lg' 
                : 'bg-white/50 hover:bg-white/70'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}