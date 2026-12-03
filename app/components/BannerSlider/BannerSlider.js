// BannerSlider.js - Simplified image handling
"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./BannerSlider.module.css";

const BannerSlider = ({ slides = [], autoScrollInterval = 4000 }) => {
  const scrollContainerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imageErrors, setImageErrors] = useState({});
  const [totalSlides, setTotalSlides] = useState(slides.length);
  const autoScrollTimerRef = useRef(null);
  const isUserInteracting = useRef(false);
  const isScrolling = useRef(false);
  const [touchStartX, setTouchStartX] = useState(0);
  const [touchEndX, setTouchEndX] = useState(0);
  const currentIndexRef = useRef(0);
  const scrollTimeoutRef = useRef(null);
  const isProgrammaticScroll = useRef(false);

  // Update total slides when slides change
  useEffect(() => {
    setTotalSlides(slides.length);
    setCurrentIndex(0);
    currentIndexRef.current = 0;
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = 0;
    }
  }, [slides]);

  // Scroll to a specific slide
  const scrollToSlide = useCallback((index) => {
    if (!scrollContainerRef.current) return;

    const container = scrollContainerRef.current;
    const containerWidth = container.offsetWidth;

    if (containerWidth > 0) {
      isProgrammaticScroll.current = true;
      isScrolling.current = true;

      const scrollPosition = index * containerWidth;
      container.scrollTo({
        left: scrollPosition,
        behavior: "smooth",
      });

      setCurrentIndex(index);
      currentIndexRef.current = index;

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      scrollTimeoutRef.current = setTimeout(() => {
        isScrolling.current = false;
        isProgrammaticScroll.current = false;
        scrollTimeoutRef.current = null;
      }, 500);
    }
  }, []);

  // Handle manual scroll (snap to nearest slide)
  const handleScroll = useCallback(() => {
    if (isProgrammaticScroll.current || isScrolling.current) {
      return;
    }

    if (!scrollContainerRef.current || isUserInteracting.current) {
      return;
    }

    const container = scrollContainerRef.current;
    const scrollLeft = container.scrollLeft;
    const containerWidth = container.offsetWidth;

    if (containerWidth > 0) {
      const newIndex = Math.round(scrollLeft / containerWidth);
      const clampedIndex = Math.min(Math.max(0, newIndex), totalSlides - 1);

      if (clampedIndex !== currentIndexRef.current) {
        const snapPosition = clampedIndex * containerWidth;
        const diff = Math.abs(scrollLeft - snapPosition);

        if (diff > 5) {
          isScrolling.current = true;
          container.scrollTo({
            left: snapPosition,
            behavior: "smooth",
          });

          if (scrollTimeoutRef.current) {
            clearTimeout(scrollTimeoutRef.current);
          }
          scrollTimeoutRef.current = setTimeout(() => {
            isScrolling.current = false;
            scrollTimeoutRef.current = null;
          }, 500);
        }

        setCurrentIndex(clampedIndex);
        currentIndexRef.current = clampedIndex;
      }
    }
  }, [totalSlides]);

  // Move to next/previous slide
  const goToNext = useCallback(() => {
    if (totalSlides <= 1 || isScrolling.current) return;

    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }

    const nextIndex = (currentIndexRef.current + 1) % totalSlides;
    scrollToSlide(nextIndex);

    setTimeout(() => {
      if (!isUserInteracting.current && !isScrolling.current) {
        startAutoScroll();
      }
    }, 3000);
  }, [totalSlides, scrollToSlide]);

  const goToPrev = useCallback(() => {
    if (totalSlides <= 1 || isScrolling.current) return;

    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }

    const prevIndex =
      currentIndexRef.current === 0
        ? totalSlides - 1
        : currentIndexRef.current - 1;
    scrollToSlide(prevIndex);

    setTimeout(() => {
      if (!isUserInteracting.current && !isScrolling.current) {
        startAutoScroll();
      }
    }, 3000);
  }, [totalSlides, scrollToSlide]);

  // Auto-scroll functionality
  const startAutoScroll = useCallback(() => {
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }

    if (totalSlides <= 1 || isUserInteracting.current || isScrolling.current)
      return;

    autoScrollTimerRef.current = setInterval(() => {
      if (
        !isScrolling.current &&
        !isUserInteracting.current &&
        !isProgrammaticScroll.current
      ) {
        const nextIndex = (currentIndexRef.current + 1) % totalSlides;
        scrollToSlide(nextIndex);
      }
    }, autoScrollInterval);
  }, [totalSlides, scrollToSlide, autoScrollInterval]);

  // Auto-scroll effect
  useEffect(() => {
    startAutoScroll();

    return () => {
      if (autoScrollTimerRef.current) {
        clearInterval(autoScrollTimerRef.current);
        autoScrollTimerRef.current = null;
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = null;
      }
    };
  }, [startAutoScroll]);

  // Pause auto-scroll on user interaction
  const handleMouseEnter = useCallback(() => {
    isUserInteracting.current = true;
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    isUserInteracting.current = false;
    setTimeout(() => {
      if (!isUserInteracting.current && !isScrolling.current) {
        startAutoScroll();
      }
    }, 500);
  }, [startAutoScroll]);

  // Touch events for mobile
  const handleTouchStart = useCallback((e) => {
    setTouchStartX(e.touches[0].clientX);
    isUserInteracting.current = true;
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }
  }, []);

  const handleTouchMove = useCallback((e) => {
    setTouchEndX(e.touches[0].clientX);
  }, []);

  const handleTouchEnd = useCallback(() => {
    const threshold = 50;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > threshold && !isScrolling.current) {
      if (diff > threshold) {
        goToNext();
      } else if (diff < -threshold) {
        goToPrev();
      }
    } else {
      isUserInteracting.current = false;
      setTimeout(() => {
        if (!isUserInteracting.current && !isScrolling.current) {
          startAutoScroll();
        }
      }, 3000);
    }

    setTouchStartX(0);
    setTouchEndX(0);
  }, [touchStartX, touchEndX, goToNext, goToPrev, startAutoScroll]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToNext();
      }
    },
    [goToPrev, goToNext],
  );

  const handleImageError = useCallback((index) => {
    setImageErrors((prev) => ({ ...prev, [index]: true }));
  }, []);

  if (!slides || slides.length === 0) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        <div
          className={styles.scrollWrapper}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onKeyDown={handleKeyDown}
          role="region"
          aria-label="بنر اسلایدر">
          {slides.length > 1 && (
            <>
              <button
                onClick={goToPrev}
                className={`${styles.arrow} ${styles.arrowLeft}`}
                aria-label="اسلاید قبلی"
                aria-controls="banner-slider">
                <ChevronLeft size={24} strokeWidth={2.5} />
              </button>
              <button
                onClick={goToNext}
                className={`${styles.arrow} ${styles.arrowRight}`}
                aria-label="اسلاید بعدی"
                aria-controls="banner-slider">
                <ChevronRight size={24} strokeWidth={2.5} />
              </button>
            </>
          )}

          <div
            ref={scrollContainerRef}
            className={styles.scrollContainer}
            onScroll={handleScroll}
            id="banner-slider"
            role="list">
            {slides.map((slide, index) => {
              const hasError = imageErrors[index];
              const altText = slide.alt || `اسلاید ${index + 1}`;
              const isActive = index === currentIndex;

              return (
                <div
                  key={index}
                  className={styles.slide}
                  role="listitem"
                  aria-current={isActive ? "true" : "false"}
                  style={{ minWidth: "100%" }}>
                  <a href={slide.href || "#"} className={styles.slideLink}>
                    {!hasError ? (
                      <picture>
                        {/* Mobile: up to 768px */}
                        <source
                          media="(max-width: 768px)"
                          srcSet={slide.mobileImage || slide.image}
                        />
                        {/* Desktop: 769px and above */}
                        <img
                          src={slide.image}
                          alt={altText}
                          className={styles.slideImage}
                          width={1440}
                          height={400}
                          loading={index === 0 ? "eager" : "lazy"}
                          onError={() => handleImageError(index)}
                          decoding="async"
                        />
                      </picture>
                    ) : (
                      <div className={styles.imageFallback}>
                        <span>{altText}</span>
                      </div>
                    )}
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {slides.length > 1 && (
          <div className={styles.dotsContainer} role="tablist">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  if (!isScrolling.current) {
                    scrollToSlide(index);
                    setTimeout(() => {
                      if (!isUserInteracting.current && !isScrolling.current) {
                        startAutoScroll();
                      }
                    }, 3000);
                  }
                }}
                className={`${styles.dot} ${currentIndex === index ? styles.dotActive : ""}`}
                aria-label={`اسلاید ${index + 1}`}
                role="tab"
                aria-selected={currentIndex === index}
                aria-controls={`slide-${index}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BannerSlider;
