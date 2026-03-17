// Mobile navbar toggle
const mobileMenuButton = document.getElementById("mobile-menu-button");
const mobileMenu = document.getElementById("mobile-menu");
const mobileMenuIconOpen = document.getElementById("mobile-menu-icon-open");
const mobileMenuIconClose = document.getElementById("mobile-menu-icon-close");

if (mobileMenuButton && mobileMenu && mobileMenuIconOpen && mobileMenuIconClose) {
  mobileMenuButton.addEventListener("click", () => {
    const isHidden = mobileMenu.classList.contains("hidden");
    mobileMenu.classList.toggle("hidden", !isHidden);
    mobileMenuIconOpen.classList.toggle("hidden", !isHidden);
    mobileMenuIconClose.classList.toggle("hidden", isHidden);
  });

  // Close menu when clicking any link inside
  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.add("hidden");
      mobileMenuIconOpen.classList.remove("hidden");
      mobileMenuIconClose.classList.add("hidden");
    });
  });
}

// Simple smooth scrolling for anchor links (for older browsers)
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const targetId = this.getAttribute("href").slice(1);
    const target = document.getElementById(targetId);
    if (target) {
      e.preventDefault();
      window.scrollTo({
        top: target.offsetTop - 60, // account for navbar
        behavior: "smooth",
      });
    }
  });
});

// IntersectionObserver-based animations (replacing framer-motion)
const animatedElements = document.querySelectorAll("[data-animate]");

const animateCounter = (el) => {
  const target = parseInt(el.getAttribute("data-target"));
  const duration = 2000;
  const startTime = performance.now();

  const update = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);
    const currentCount = Math.floor(easedProgress * target);

    el.textContent = currentCount.toLocaleString() + "+";

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target.toLocaleString() + "+";
    }
  };

  requestAnimationFrame(update);
};

if ("IntersectionObserver" in window && animatedElements.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const type = el.getAttribute("data-animate");

          el.classList.remove("opacity-0");
          if (type === "fade-in") {
            el.classList.add("animate-fade-in");
          } else if (type === "slide-up") {
            el.classList.add("animate-slide-up");
          } else if (type === "count-up") {
            animateCounter(el);
          }

          observer.unobserve(el);
        }
      });
    },
    {
      threshold: 0.15,
    }
  );

  animatedElements.forEach((el) => observer.observe(el));
} else {
  // Fallback: show everything if IntersectionObserver is not supported
  animatedElements.forEach((el) => {
    el.classList.remove("opacity-0");
  });
}

// Booking form logic (vanilla JS version of handleSubmit)
const tripTypeTabs = document.getElementById("trip-type-tabs");
const returnDateWrapper = document.getElementById("return-date-wrapper");
const bookingForm = document.getElementById("booking-form");
const bookingSubmitButton = document.getElementById("booking-submit");

let currentTripType = "ONE WAY";

if (tripTypeTabs && returnDateWrapper) {
  tripTypeTabs.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const type = target.getAttribute("data-trip-type");
    if (!type) return;

    currentTripType = type;

    // Update tab styles
    tripTypeTabs.querySelectorAll("button").forEach((btn) => {
      const btnType = btn.getAttribute("data-trip-type");
      if (btnType === currentTripType) {
        btn.classList.remove("bg-white", "text-gray-800", "hover:bg-gray-200");
        btn.classList.add("bg-teal-400", "text-white", "shadow-md");
      } else {
        btn.classList.add("bg-white", "text-gray-800", "hover:bg-gray-200");
        btn.classList.remove("bg-teal-400", "text-white", "shadow-md");
      }
    });

    // Show / hide return date
    if (currentTripType === "ROUND TRIP") {
      returnDateWrapper.classList.remove("hidden");
    } else {
      returnDateWrapper.classList.add("hidden");
      const returnInput = returnDateWrapper.querySelector('input[name="returndate"]');
      if (returnInput) {
        returnInput.value = "";
      }
    }
  });
}

if (bookingSubmitButton && bookingForm) {
  bookingSubmitButton.addEventListener("click", async () => {
    if (!bookingForm.reportValidity()) {
      return;
    }

    const formData = new FormData(bookingForm);
    formData.append("triptype", currentTripType);

    // Convert FormData to URLSearchParams for better compatibility with Apps Script no-cors mode
    const params = new URLSearchParams();
    for (const pair of formData) {
      params.append(pair[0], pair[1]);
    }

    try {
      // REPLACE THE URL BELOW with your Google Apps Script Web App URL after deployment
      // mode: 'no-cors' allows submission from local files (file://)
      await fetch(
        "https://script.google.com/macros/s/AKfycbw4VaeUfp0Z7RfEQAoUfeyxXZWI82edC98VdJ_I0oPHE-XK_w-a3tCddZAy1LQ2f05dQw/exec",
        {
          method: "POST",
          body: params,
          mode: "no-cors",
        }
      );

      // With no-cors, we can't read the response message, 
      // but if no error was thrown, the data was sent successfully.
      console.log("Submission sent!");
      const successModal = document.getElementById("success-modal");
      const closeSuccessModal = document.getElementById("close-success-modal");

      if (successModal) {
        successModal.classList.remove("hidden");
        // Force reflow
        successModal.offsetHeight;
        successModal.classList.add("opacity-100");
        successModal.querySelector("div").classList.add("scale-100");

        const closeModal = () => {
          successModal.classList.remove("opacity-100");
          successModal.querySelector("div").classList.remove("scale-100");
          setTimeout(() => {
            successModal.classList.add("hidden");
          }, 300);
        };

        if (closeSuccessModal) {
          closeSuccessModal.onclick = closeModal;
        }

        // Close on backdrop click
        successModal.onclick = (e) => {
          if (e.target === successModal) closeModal();
        };
      }

      bookingForm.reset();
      currentTripType = "ONE WAY";

      // Reset tabs to default
      if (tripTypeTabs) {
        tripTypeTabs.querySelectorAll("button").forEach((btn) => {
          const type = btn.getAttribute("data-trip-type");
          if (type === "ONE WAY") {
            btn.classList.remove("bg-white", "text-gray-800", "hover:bg-gray-200");
            btn.classList.add("bg-teal-400", "text-white", "shadow-md");
          } else {
            btn.classList.add("bg-white", "text-gray-800", "hover:bg-gray-200");
            btn.classList.remove("bg-teal-400", "text-white", "shadow-md");
          }
        });
      }
      if (returnDateWrapper) {
        returnDateWrapper.classList.add("hidden");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("There was an error submitting your booking.");
    }
  });
}

// 3D Coverflow Carousel
const servicesTrack = document.getElementById("services-track");
const serviceSlides = servicesTrack
  ? Array.from(servicesTrack.querySelectorAll(".service-swiper-slide"))
  : [];

if (servicesTrack && serviceSlides.length > 0) {
  let currentIndex = 0;

  const updateSlider = () => {
    serviceSlides.forEach((slide, index) => {
      // Remove all state classes
      slide.classList.remove("active", "prev", "next", "inactive");

      const totalSlides = serviceSlides.length;
      const prevIndex = (currentIndex - 1 + totalSlides) % totalSlides;
      const nextIndex = (currentIndex + 1) % totalSlides;

      if (index === currentIndex) {
        slide.classList.add("active");
      } else if (index === prevIndex) {
        slide.classList.add("prev");
      } else if (index === nextIndex) {
        slide.classList.add("next");
      } else {
        slide.classList.add("inactive");
      }
    });
  };

  const goToNext = () => {
    currentIndex = (currentIndex + 1) % serviceSlides.length;
    updateSlider();
  };

  const goToPrev = () => {
    currentIndex = (currentIndex - 1 + serviceSlides.length) % serviceSlides.length;
    updateSlider();
  };

  // Click handlers for navigation
  serviceSlides.forEach((slide, index) => {
    slide.addEventListener("click", () => {
      if (slide.classList.contains("prev")) {
        goToPrev();
      } else if (slide.classList.contains("next")) {
        goToNext();
      }
    });
  });

  // Arrow button navigation
  const prevButton = document.getElementById("services-prev");
  const nextButton = document.getElementById("services-next");

  if (prevButton) {
    prevButton.addEventListener("click", goToPrev);
  }
  if (nextButton) {
    nextButton.addEventListener("click", goToNext);
  }

  // Keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      goToPrev();
    } else if (e.key === "ArrowRight") {
      goToNext();
    }
  });

  // Initial state
  updateSlider();

  // Touch/swipe support for mobile
  let touchStartX = 0;
  let touchEndX = 0;
  let isDragging = false;

  const handleTouchStart = (e) => {
    touchStartX = e.touches[0].clientX;
    isDragging = false;
  };

  const handleTouchMove = (e) => {
    isDragging = true;
  };

  const handleTouchEnd = (e) => {
    if (!isDragging) return;
    touchEndX = e.changedTouches[0].clientX;
    const swipeThreshold = 50; // Minimum swipe distance

    if (touchStartX - touchEndX > swipeThreshold) {
      // Swipe left - go to next
      goToNext();
    } else if (touchEndX - touchStartX > swipeThreshold) {
      // Swipe right - go to previous
      goToPrev();
    }
  };

  // Add touch event listeners
  if (servicesTrack) {
    servicesTrack.addEventListener("touchstart", handleTouchStart, { passive: true });
    servicesTrack.addEventListener("touchmove", handleTouchMove, { passive: true });
    servicesTrack.addEventListener("touchend", handleTouchEnd, { passive: true });
  }

  // Autoplay (3 seconds)
  let autoplayInterval = setInterval(goToNext, 3000);

  // Pause autoplay on hover/touch
  const servicesSlider = document.getElementById("services-slider");
  if (servicesSlider) {
    servicesSlider.addEventListener("mouseenter", () => {
      clearInterval(autoplayInterval);
    });
    servicesSlider.addEventListener("mouseleave", () => {
      clearInterval(autoplayInterval);
      autoplayInterval = setInterval(goToNext, 3000);
    });

    // Pause autoplay when user interacts
    servicesSlider.addEventListener("touchstart", () => {
      clearInterval(autoplayInterval);
    }, { passive: true });

    // Resume autoplay after touch ends (with delay)
    servicesSlider.addEventListener("touchend", () => {
      clearInterval(autoplayInterval);
      setTimeout(() => {
        autoplayInterval = setInterval(goToNext, 3000);
      }, 3000); // Resume after 3 seconds of no interaction
    }, { passive: true });
  }
}

// Testimonials Carousel Logic
const testimonialsSlider = document.getElementById("testimonials-slider");
const testimonialsTrack = document.getElementById("testimonials-track");
const testimonialSlides = testimonialsTrack
  ? Array.from(testimonialsTrack.querySelectorAll(".testimonial-slide"))
  : [];

if (testimonialsSlider && testimonialsTrack && testimonialSlides.length > 0) {
  let testimonialIndex = 0;
  let testimonialAutoplay;

  const getSlidesPerView = () => {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 768) return 2;
    return 1;
  };

  const updateTestimonialSlider = () => {
    const slidesPerView = getSlidesPerView();
    const maxIndex = testimonialSlides.length - slidesPerView;

    if (testimonialIndex > maxIndex) testimonialIndex = 0;
    if (testimonialIndex < 0) testimonialIndex = maxIndex;

    const gap = 32; // 2rem in pixels
    const slideWidth = testimonialSlides[0].offsetWidth;
    const moveX = testimonialIndex * (slideWidth + gap);

    testimonialsTrack.style.transform = `translateX(-${moveX}px)`;
  };

  const nextTestimonial = () => {
    const slidesPerView = getSlidesPerView();
    const maxIndex = testimonialSlides.length - slidesPerView;
    testimonialIndex++;
    if (testimonialIndex > maxIndex) testimonialIndex = 0;
    updateTestimonialSlider();
    resetTestimonialAutoplay();
  };

  const prevTestimonial = () => {
    const slidesPerView = getSlidesPerView();
    const maxIndex = testimonialSlides.length - slidesPerView;
    testimonialIndex--;
    if (testimonialIndex < 0) testimonialIndex = maxIndex;
    updateTestimonialSlider();
    resetTestimonialAutoplay();
  };

  const startTestimonialAutoplay = () => {
    testimonialAutoplay = setInterval(() => {
      const slidesPerView = getSlidesPerView();
      const maxIndex = testimonialSlides.length - slidesPerView;

      testimonialIndex++;
      if (testimonialIndex > maxIndex) {
        testimonialIndex = 0;
      }
      updateTestimonialSlider();
    }, 5000);
  };

  const resetTestimonialAutoplay = () => {
    clearInterval(testimonialAutoplay);
    startTestimonialAutoplay();
  };

  // Add click listeners to navigation buttons
  const testimonialPrevBtn = document.getElementById("testimonials-prev");
  const testimonialNextBtn = document.getElementById("testimonials-next");

  if (testimonialPrevBtn) {
    testimonialPrevBtn.addEventListener("click", prevTestimonial);
  }
  if (testimonialNextBtn) {
    testimonialNextBtn.addEventListener("click", nextTestimonial);
  }

  // Handle window resize
  window.addEventListener("resize", () => {
    updateTestimonialSlider();
  });

  // Initial update and start
  updateTestimonialSlider();
  startTestimonialAutoplay();

  // Testimonial accessibility / pause on hover
  testimonialsSlider.addEventListener("mouseenter", () => clearInterval(testimonialAutoplay));
  testimonialsSlider.addEventListener("mouseleave", startTestimonialAutoplay);
  testimonialsSlider.addEventListener("touchstart", () => clearInterval(testimonialAutoplay), { passive: true });
  testimonialsSlider.addEventListener("touchend", () => {
    setTimeout(startTestimonialAutoplay, 3000);
  }, { passive: true });
}

