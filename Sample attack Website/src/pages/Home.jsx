import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

// Hero Slider Data
const DEFAULT_SLIDES = [
  {
    badge: "NEW ARRIVAL",
    title: "Powerful Performance. Unmatched Quality.",
    description: "Discover the latest computers and components built for performance and reliability.",
    image: "/static/images/hero-gaming-setup.png",
    buttonText: "Shop Now",
    link: "/products"
  },
  {
    badge: "SPECIAL OFFER",
    title: "Next-Gen Gaming Desktops & Laptops",
    description: "Experience extreme frame rates and raw performance with custom setups and premium laptops.",
    image: "/static/images/hero-computer.avif",
    buttonText: "Explore Shop",
    link: "/products"
  },
  {
    badge: "TOP HARDWARE",
    title: "Elite Level NVIDIA & ASUS Upgrades",
    description: "Upgrade your rig with high-performance graphics cards, CPU coolers, and fast storage.",
    image: "/static/images/asus-rog.avif",
    buttonText: "Buy Now",
    link: "/products"
  }
];

// Feature Bar Data
const FEATURES = [
  {
    title: "Free Shipping",
    desc: "On orders over $99",
    icon: (
      <svg className="w-6 h-6 stroke-current" fill="none" strokeWidth="2.2" viewBox="0 0 24 24">
        <rect x="1" y="3" width="15" height="13" rx="2" ry="2" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    )
  },
  {
    title: "Easy Returns",
    desc: "30-day return policy",
    icon: (
      <svg className="w-6 h-6 stroke-current" fill="none" strokeWidth="2.2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89M9 11l3 3 6-6" />
      </svg>
    )
  },
  {
    title: "Secure Payments",
    desc: "100% secure checkout",
    icon: (
      <svg className="w-6 h-6 stroke-current" fill="none" strokeWidth="2.2" viewBox="0 0 24 24">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    )
  },
  {
    title: "Expert Support",
    desc: "24/7 customer support",
    icon: (
      <svg className="w-6 h-6 stroke-current" fill="none" strokeWidth="2.2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 18v-6a9 9 0 0 1 18 0v6" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
      </svg>
    )
  }
];

export default function Home() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [slides, setSlides] = useState(DEFAULT_SLIDES);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedMap, setAddedMap] = useState({});

  // Fetch Sliders from Database API
  useEffect(() => {
    const fetchSliders = async () => {
      try {
        const response = await fetch("/api/sliders");
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.sliders && data.sliders.length > 0) {
            const mappedSliders = data.sliders.map((s, idx) => ({
              badge: s.badge || (idx === 0 ? "NEW ARRIVAL" : idx === 1 ? "SPECIAL OFFER" : "HOT DEAL"),
              title: s.title,
              description: s.subtitle || "",
              image: s.image.startsWith("http") || s.image.startsWith("/") ? s.image : `/static/${s.image}`,
              buttonText: s.button_text || "Shop Now",
              link: s.button_link || "/products"
            }));
            setSlides(mappedSliders);
          }
        }
      } catch (err) {
        console.error("Failed to load sliders from API, using default slides", err);
      }
    };
    fetchSliders();
  }, []);

  // Slide Auto-play Effect
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slideIndex, slides.length]);

  // Fetch Featured Products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/secure/search?q=");
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.products) {
            // Take the first 8 active products
            setProducts(data.products.slice(0, 8));
          }
        }
      } catch (err) {
        console.error("Failed to load featured products", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handlePrevSlide = () => {
    setSlideIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const handleAddToCart = (product) => {
    const title = product.name.trim();
    const price = `$${parseFloat(product.price).toFixed(2)}`;
    const image = product.image ? (product.image.startsWith("http") || product.image.startsWith("/") ? product.image : `/static/${product.image}`) : "";
    const category = "Hardware";

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingIdx = cart.findIndex((item) => item.title === title && item.options === "");

    if (existingIdx > -1) {
      cart[existingIdx].quantity += 1;
    } else {
      cart.push({ title, price, image, category, options: "", quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));

    // Visual button feedback
    setAddedMap((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedMap((prev) => ({ ...prev, [product.id]: false }));
    }, 1500);
  };

  return (
    <main className="w-full pb-16 space-y-12 select-none page-transition">
      
      {/* 1. Full-Width Hero Slider */}
      <section className="relative w-full h-[320px] sm:h-[420px] md:h-[500px] lg:h-[580px] overflow-hidden group bg-slate-900 shadow-md">
        
        {/* Slide Content */}
        {slides.map((slide, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-all duration-1000 cubic-bezier(0.16, 1, 0.3, 1) ${
              idx === slideIndex ? "opacity-100 pointer-events-auto scale-100 z-10" : "opacity-0 pointer-events-none scale-[1.02] z-0"
            }`}
          >
            {/* Slide Image */}
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover select-none pointer-events-none"
            />
            {/* Left Overlay Gradient Backdrop */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/70 to-transparent z-10" />

            {/* Slide Info Wrapper (Aligned to standard container width) */}
            <div className="absolute inset-0 flex items-center z-20">
              <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-white">
                <div className="max-w-[90%] sm:max-w-md md:max-w-lg lg:max-w-xl space-y-3 sm:space-y-4 md:space-y-5">
                  <span className="inline-block text-blue-400 font-extrabold text-[10px] sm:text-xs tracking-[0.2em] uppercase bg-blue-500/10 px-3 py-1 rounded-full border border-blue-400/20">
                    {slide.badge}
                  </span>
                  
                  <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15] sm:leading-tight">
                    {slide.title.split('. ').map((part, i) => (
                      <span key={i} className="block">{part}{i === 0 && slide.title.includes('.') ? '.' : ''}</span>
                    ))}
                  </h1>

                  <p className="text-slate-300 text-xs sm:text-sm md:text-base lg:text-lg font-medium leading-relaxed max-w-sm sm:max-w-md md:max-w-lg">
                    {slide.description}
                  </p>

                  <div className="pt-2 sm:pt-3">
                    <Link
                      to={slide.link}
                      className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 sm:px-6 py-2.5 sm:py-3.5 rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/30 hover:shadow-blue-600/40 transform hover:-translate-y-0.5 text-xs sm:text-sm"
                    >
                      {slide.buttonText}
                      <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-current stroke-2 fill-none" viewBox="0 0 24 24">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Navigation Arrows */}
        <button
          onClick={handlePrevSlide}
          className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 rounded-full bg-slate-950/20 hover:bg-blue-600 text-white transition-all duration-200 opacity-0 group-hover:opacity-100 hover:scale-105 active:scale-95 shadow-lg backdrop-blur-md border border-white/5"
          aria-label="Previous Slide"
        >
          <svg className="w-4 h-4 sm:w-5 sm:h-5 fill-none stroke-current stroke-2.5" viewBox="0 0 24 24">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button
          onClick={handleNextSlide}
          className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 rounded-full bg-slate-950/20 hover:bg-blue-600 text-white transition-all duration-200 opacity-0 group-hover:opacity-100 hover:scale-105 active:scale-95 shadow-lg backdrop-blur-md border border-white/5"
          aria-label="Next Slide"
        >
          <svg className="w-4 h-4 sm:w-5 sm:h-5 fill-none stroke-current stroke-2.5" viewBox="0 0 24 24">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* Pagination Dots */}
        <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setSlideIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                idx === slideIndex ? "w-6 bg-blue-600 shadow-md shadow-blue-500/50" : "w-2 bg-white/40 hover:bg-white/70"
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Centered Main Page Content Wrapper */}
      <div className="container mx-auto max-w-7xl px-4 space-y-12">
        
        {/* 2. Feature Bar */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 bg-white p-5 rounded-2xl shadow-sm border border-slate-100/80">
          {FEATURES.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors duration-300 group"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-50/70 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 transform group-hover:scale-105">
                {item.icon}
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm md:text-base tracking-wide">
                  {item.title}
                </h4>
                <p className="text-slate-400 text-xs md:text-sm font-semibold mt-0.5">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* 3. Featured Products */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-lg sm:text-2xl font-black text-slate-800 tracking-tight">
              Featured Products
            </h2>
            <Link
              to="/products"
              className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-0.5 group"
            >
              View All 
              <span className="transform group-hover:translate-x-0.5 transition-transform duration-200 font-normal text-base">&rsaquo;</span>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white border border-slate-100 rounded-2xl p-4 space-y-4">
                  <div className="skeleton aspect-square rounded-xl w-full" />
                  <div className="skeleton h-4 w-12" />
                  <div className="skeleton h-5 w-3/4" />
                  <div className="skeleton h-4 w-5/6" />
                  <div className="skeleton h-8 w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {products.map((product) => {
                const imagePath = product.image
                  ? (product.image.startsWith("http") || product.image.startsWith("/") ? product.image : `/static/${product.image}`)
                  : "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=500&q=80";

                return (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl border border-slate-100 hover:border-transparent hover:shadow-xl hover:shadow-slate-100/70 transition-all duration-300 p-3 sm:p-4 flex flex-col justify-between group relative"
                  >
                    <div>
                      {/* Image Box */}
                      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center p-2 mb-3.5 transition-transform duration-300 group-hover:scale-[1.01]">
                        <Link to={`/products/${product.slug}`} className="w-full h-full flex items-center justify-center">
                          <img
                            src={imagePath}
                            alt={product.name}
                            className="w-full h-full object-contain mix-blend-multiply select-none pointer-events-none"
                          />
                        </Link>
                      </div>

                      {/* Category tag */}
                      <span className="text-[9px] uppercase font-bold tracking-widest text-blue-500 bg-blue-50 px-2 py-0.5 rounded">
                        Hardware
                      </span>

                      {/* Title */}
                      <h3 className="mt-2 text-xs sm:text-sm md:text-base font-extrabold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors duration-200">
                        <Link to={`/products/${product.slug}`}>
                          {product.name}
                        </Link>
                      </h3>

                      {/* Description */}
                      <p className="mt-1 text-[11px] text-slate-400 line-clamp-2 leading-normal">
                        {product.description}
                      </p>

                      {/* Stars and Reviews */}
                      <div className="flex items-center gap-1.5 mt-2">
                        <div className="flex items-center text-amber-400 text-xs">
                          {"★".repeat(5)}
                        </div>
                        <span className="text-[10px] text-slate-400 font-semibold">
                          ({40 + (product.id * 7) % 90})
                        </span>
                      </div>
                    </div>

                    {/* Pricing and Cart button */}
                    <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                          Price
                        </span>
                        <strong className="text-sm sm:text-base md:text-lg font-black text-slate-800 mt-0.5">
                          ${parseFloat(product.price).toFixed(2)}
                        </strong>
                      </div>

                      <button
                        onClick={() => handleAddToCart(product)}
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-all duration-300 cursor-pointer ${
                          addedMap[product.id]
                            ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                            : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 hover:-translate-y-0.5"
                        }`}
                        aria-label="Add to Cart"
                      >
                        {addedMap[product.id] ? (
                          <svg className="w-4 h-4 sm:w-5 sm:h-5 stroke-current stroke-2.5 fill-none" viewBox="0 0 24 24">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4 sm:w-5 sm:h-5 stroke-current stroke-2 fill-none" viewBox="0 0 24 24">
                            <circle cx="9" cy="21" r="1" />
                            <circle cx="20" cy="21" r="1" />
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-slate-100 rounded-2xl py-16 text-center">
              <span className="text-4xl">🔍</span>
              <h3 className="mt-4 font-bold text-slate-800 text-lg">No products found</h3>
              <p className="text-slate-400 text-sm mt-1">Please try again later or check backend seed data.</p>
            </div>
          )}
        </section>

      </div>

    </main>
  );
}
