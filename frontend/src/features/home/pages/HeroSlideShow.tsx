import { useEffect, useState } from 'react';
import './hero-slideshow.css';

type Slide = {
  name: string;
  image: string;
  alt: string;
};

export function HeroSlideshow({ slides }: { slides: Slide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let interval: number | undefined;

    const updateAutoplay = () => {
      window.clearInterval(interval);
      if (motionPreference.matches) return;

      interval = window.setInterval(() => {
        setActiveIndex((current) => (current + 1) % slides.length);
      }, 2000);
    };

    updateAutoplay();
    motionPreference.addEventListener('change', updateAutoplay);

    return () => {
      motionPreference.removeEventListener('change', updateAutoplay);
      window.clearInterval(interval);
    };
  }, [slides.length]);

  return (
    <div className="hero-slideshow">
      {slides.map((slide, index) => (
        <figure
          key={slide.name}
          className={
            index === activeIndex
              ? 'hero-slideshow__slide hero-slideshow__slide--active'
              : 'hero-slideshow__slide'
          }
          aria-hidden={index !== activeIndex}
        >
          <img src={slide.image} alt={slide.alt} />
          <figcaption>{slide.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}