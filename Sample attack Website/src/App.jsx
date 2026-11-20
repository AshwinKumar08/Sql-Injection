import React, { useState, useEffect, Suspense, lazy, useRef } from "react";
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate, Navigate } from "react-router-dom";
import {
  Facebook,
  Instagram,
  Youtube,
  Linkedin,
  Twitter,
  Send,
  ShieldCheck,
  Truck,
  Award,
  Headphones,
  ArrowUp,
} from "lucide-react";
import "./Footer.css";
import { NotificationProvider } from "./components/NotificationContext";
import { ConfirmDeleteProvider } from "./components/ConfirmDeleteContext";

// Context for global auth state
export const AuthContext = React.createContext(null);

// Lazy-loaded public page components
const Home = lazy(() => import("./pages/Home.jsx"));
const Products = lazy(() => import("./pages/Products.jsx"));
const ProductDetail = lazy(() => import("./pages/ProductDetail.jsx"));
const Categories = lazy(() => import("./pages/Categories.jsx"));
const CategoryDetail = lazy(() => import("./pages/CategoryDetail.jsx"));
const Search = lazy(() => import("./pages/Search.jsx"));
const Compare = lazy(() => import("./pages/Compare.jsx"));
const Wishlist = lazy(() => import("./pages/Wishlist.jsx"));
const Cart = lazy(() => import("./pages/Cart.jsx"));
const Checkout = lazy(() => import("./pages/Checkout.jsx"));
const Brands = lazy(() => import("./pages/Brands.jsx"));
const BrandDetail = lazy(() => import("./pages/BrandDetail.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const Contact = lazy(() => import("./pages/Contact.jsx"));
const Faq = lazy(() => import("./pages/Faq.jsx"));
const Terms = lazy(() => import("./pages/Terms.jsx"));
const Sitemap = lazy(() => import("./pages/Sitemap.jsx"));
const TrackOrder = lazy(() => import("./pages/TrackOrder.jsx"));
const Blog = lazy(() => import("./pages/Blog.jsx"));
const BlogPost = lazy(() => import("./pages/BlogPost.jsx"));

// Lazy-loaded auth page components
const Login = lazy(() => import("./pages/Login.jsx"));
const Signup = lazy(() => import("./pages/Signup.jsx"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword.jsx"));

// Lazy-loaded admin page components
const AdminDashboard = lazy(() => import("./pages/AdminDashboard.jsx"));
const AdminSettings = lazy(() => import("./pages/AdminSettings.jsx"));
const AdminCategories = lazy(() => import("./pages/AdminCategories.jsx"));
const AdminProducts = lazy(() => import("./pages/AdminProducts.jsx"));
const AdminSliders = lazy(() => import("./pages/AdminSliders.jsx"));
const AdminSlidersCreate = lazy(() => import("./pages/AdminSlidersCreate.jsx"));
const AdminSlidersEdit = lazy(() => import("./pages/AdminSlidersEdit.jsx"));
const AdminOrders = lazy(() => import("./pages/AdminOrders.jsx"));
const AdminUsers = lazy(() => import("./pages/AdminUsers.jsx"));
const AdminComments = lazy(() => import("./pages/AdminComments.jsx"));
const AdminTickets = lazy(() => import("./pages/AdminTickets.jsx"));
const AdminProductsCreate = lazy(() => import("./pages/AdminProductsCreate.jsx"));
const AdminProductsEdit = lazy(() => import("./pages/AdminProductsEdit.jsx"));
const AdminCategoriesCreate = lazy(() => import("./pages/AdminCategoriesCreate.jsx"));
const AdminCategoriesEdit = lazy(() => import("./pages/AdminCategoriesEdit.jsx"));
const AdminUsersCreate = lazy(() => import("./pages/AdminUsersCreate.jsx"));
const AdminUsersEdit = lazy(() => import("./pages/AdminUsersEdit.jsx"));
const AdminCommentsEdit = lazy(() => import("./pages/AdminCommentsEdit.jsx"));
const AdminTicketsShow = lazy(() => import("./pages/AdminTicketsShow.jsx"));
const AdminOrdersShow = lazy(() => import("./pages/AdminOrdersShow.jsx"));

// Lazy-loaded user page components
const UserDashboard = lazy(() => import("./pages/UserDashboard.jsx"));
const UserOrders = lazy(() => import("./pages/UserOrders.jsx"));
const UserOrderDetail = lazy(() => import("./pages/UserOrderDetail.jsx"));
const UserAddresses = lazy(() => import("./pages/UserAddresses.jsx"));
const UserAccount = lazy(() => import("./pages/UserAccount.jsx"));
const UserChangePassword = lazy(() => import("./pages/UserChangePassword.jsx"));
const UserSupport = lazy(() => import("./pages/UserSupport.jsx"));
const UserSupportShow = lazy(() => import("./pages/UserSupportShow.jsx"));

// Session sync component to fetch current user status on route transitions
function SessionSync({ onSessionUpdate }) {
  const location = useLocation();

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const response = await fetch("/api/auth/status", {
          credentials: "include",
          headers: {
            "X-SPA-Request": "true"
          }
        });
        if (response.ok) {
          const data = await response.json();
          onSessionUpdate({ ...data, loading: false });
        } else {
          onSessionUpdate({ logged_in: false, user: null, loading: false });
        }
      } catch (err) {
        console.error("Auth status check failed", err);
        onSessionUpdate({ logged_in: false, user: null, loading: false });
      }
    };
    checkAuthStatus();
  }, [location.pathname, onSessionUpdate]);

  return null;
}

// Public Header Component
function Header({ session }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const dropdownRef = useRef(null);

  const updateCounts = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    setCartCount(totalItems);

    const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
    setWishlistCount(wishlist.length);
  };

  useEffect(() => {
    updateCounts();
    window.addEventListener("cart-updated", updateCounts);
    window.addEventListener("wishlist-updated", updateCounts);
    return () => {
      window.removeEventListener("cart-updated", updateCounts);
      window.removeEventListener("wishlist-updated", updateCounts);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleCategoryClick = (path) => {
    setIsMenuOpen(false);
    navigate(path);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = e.target.search.value;
    setSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <header className="bg-white border-b border-gray-100 py-4 font-sans sticky top-0 z-[9999] shadow-sm select-none">
      <div className="container mx-auto px-4 max-w-7xl flex flex-col items-center gap-4">
        
        {/* Row 1: Centered Logo */}
        <Link to="/" className="flex flex-col items-center select-none group">
          <span className="text-2xl font-bold tracking-widest text-gray-900 transition-colors group-hover:text-blue-600">GOLIMAR</span>
          <div className="h-[1px] w-full bg-gray-200 my-1"></div>
          <span className="text-[10px] tracking-[0.3em] text-gray-500 font-semibold transition-colors group-hover:text-blue-500">STORE</span>
        </Link>

        {/* Row 2: Navbar controls */}
        <div className="w-full flex items-center justify-between relative mt-1">
          
          {/* Left: All Categories Dropdown button */}
          <div 
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setIsMenuOpen(true)}
            onMouseLeave={() => setIsMenuOpen(false)}
          >
            <button 
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-5 rounded-lg flex items-center gap-2 transition-all text-sm shadow-md shadow-blue-100"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
              All Categories
              <svg className={`w-3.5 h-3.5 fill-none stroke-current stroke-[2.5] transition-transform duration-300 ${isMenuOpen ? "rotate-180" : ""}`} viewBox="0 0 24 24">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {/* Dropdown Menu */}
            <div className={`absolute top-full left-0 w-60 bg-white border border-gray-100 rounded-xl shadow-xl py-2 mt-1.5 transition-all duration-300 origin-top-left z-[999] before:absolute before:content-[''] before:-top-2 before:left-0 before:w-full before:h-2 ${
              isMenuOpen ? "opacity-100 scale-100 translate-y-0 pointer-events-auto" : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
            }`}>
              {[
                { name: "Laptops", slug: "laptops" },
                { name: "Desktops", slug: "desktops" },
                { name: "Components", slug: "components" },
                { name: "Monitors", slug: "monitors" },
                { name: "Peripherals", slug: "peripherals" },
                { name: "Networking", slug: "networking" },
                { name: "Storage", slug: "storage" },
                { name: "Accessories", slug: "accessories" }
              ].map(cat => (
                <a 
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  onClick={(e) => { e.preventDefault(); handleCategoryClick(`/category/${cat.slug}`); }}
                  className="block px-5 py-3.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors font-semibold"
                >
                  {cat.name}
                </a>
              ))}
            </div>
          </div>

          {/* Center: Navigation Links */}
          <ul className="hidden lg:flex items-center gap-8 text-sm font-semibold text-gray-600 select-none">
            <li>
              <Link to="/" className={`hover:text-blue-600 transition-colors ${location.pathname === "/" ? "text-blue-600" : ""}`}>Home</Link>
            </li>
            <li>
              <Link to="/products" className={`hover:text-blue-600 transition-colors ${location.pathname === "/products" ? "text-blue-600" : ""}`}>Products</Link>
            </li>
            <li>
              <Link to="/blog" className={`hover:text-blue-600 transition-colors ${location.pathname === "/blog" ? "text-blue-600" : ""}`}>Blog</Link>
            </li>
            <li>
              <Link to="/about" className={`hover:text-blue-600 transition-colors ${location.pathname === "/about" ? "text-blue-600" : ""}`}>About Us</Link>
            </li>
            <li>
              <Link to="/contact-us" className={`hover:text-blue-600 transition-colors ${location.pathname === "/contact-us" ? "text-blue-600" : ""}`}>Contact Us</Link>
            </li>
          </ul>

          {/* Right: Action Icons */}
          {/* Right: Action Icons */}
          <div className="flex items-center gap-4 text-gray-700 select-none">
            {/* Search Toggler */}
            <div className="relative">
              <button 
                onClick={() => setSearchOpen(!searchOpen)} 
                className="p-2.5 hover:bg-slate-50 hover:text-blue-600 rounded-full transition-all duration-200 flex items-center justify-center hover:scale-105 active:scale-95"
                title="Search"
              >
                <svg className="w-6 h-6 fill-none stroke-current stroke-[2.2]" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>

              {searchOpen && (
                <form 
                  onSubmit={handleSearchSubmit} 
                  className="absolute right-0 top-full mt-2 bg-white border border-gray-100 rounded-xl shadow-xl p-3 flex gap-2 w-72 z-[999] animate-in fade-in duration-200"
                >
                  <input 
                    name="search" 
                    type="text" 
                    placeholder="Search products..." 
                    required 
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-full focus:outline-none focus:border-blue-500 font-medium" 
                    autoFocus
                  />
                  <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors">Search</button>
                </form>
              )}
            </div>

            {/* Account / Login Icon */}
            {session.logged_in && session.user ? (
              <Link 
                to={session.user.is_admin === 1 ? "/admin" : "/dashboard"} 
                className="p-2.5 hover:bg-slate-50 hover:text-blue-600 rounded-full transition-all duration-200 flex items-center justify-center hover:scale-105 active:scale-95"
                title={session.user.full_name}
              >
                <svg className="w-6 h-6 fill-none stroke-current stroke-[2.2]" viewBox="0 0 24 24">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </Link>
            ) : (
              <Link 
                to="/login" 
                className="p-2.5 hover:bg-slate-50 hover:text-blue-600 rounded-full transition-all duration-200 flex items-center justify-center hover:scale-105 active:scale-95"
                title="Sign In"
              >
                <svg className="w-6 h-6 fill-none stroke-current stroke-[2.2]" viewBox="0 0 24 24">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </Link>
            )}

            {/* Wishlist Link with Badge */}
            <Link 
              to="/wishlist" 
              className="p-2.5 hover:bg-slate-50 hover:text-blue-600 rounded-full transition-all duration-200 flex items-center justify-center relative hover:scale-105 active:scale-95"
              title="View Wishlist"
            >
              <svg className="w-6 h-6 fill-none stroke-current stroke-[2.2]" viewBox="0 0 24 24">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-blue-600 text-white font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-white shadow-sm">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Link with Badge */}
            <Link 
              to="/cart" 
              className="p-2.5 hover:bg-slate-50 hover:text-blue-600 rounded-full transition-all duration-200 flex items-center justify-center relative hover:scale-105 active:scale-95"
              title="View Cart"
            >
              <svg className="w-6 h-6 fill-none stroke-current stroke-[2.2]" viewBox="0 0 24 24">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-blue-600 text-white font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

      </div>
    </header>
  );
}

// Public Navbar Component (Replaced with null as Header encapsulates it now)
function Navbar() {
  return null;
}

// Public Footer Component
function Footer() {
  return (
    <footer className="golimar-footer">
      <div className="footer-container">
        <div className="footer-main">
          <div className="footer-brand">
            <div className="footer-logo">
              <div className="footer-logo-icon">G</div>
              <div>
                <h2>GOLIMAR</h2>
                <span>Computer Store</span>
              </div>
            </div>

            <p>
              Premium computers, components, and accessories for gamers,
              creators, and professionals. Built for performance. Chosen for
              reliability.
            </p>

            <div className="footer-socials">
              <a href="#"><Facebook size={18} /></a>
              <a href="#"><Twitter size={18} /></a>
              <a href="#"><Instagram size={18} /></a>
              <a href="#"><Youtube size={18} /></a>
              <a href="#"><Linkedin size={18} /></a>
            </div>
          </div>

          <FooterColumn
            title="Company"
            links={["About Us", "Careers", "Blog", "Press", "Contact Us"]}
          />

          <FooterColumn
            title="Shop"
            links={[
              "Laptops",
              "Desktops",
              "Components",
              "Monitors",
              "Accessories",
              "Networking",
              "Storage",
            ]}
          />

          <FooterColumn
            title="Support"
            links={[
              "Help Center",
              "Warranty",
              "Returns & Refunds",
              "Shipping Info",
              "Track Your Order",
              "Privacy Policy",
              "Terms of Service",
            ]}
          />

          <div className="footer-newsletter">
            <h3>Newsletter</h3>
            <div className="footer-title-line"></div>
            <p>
              Subscribe to get updates on new arrivals, special offers and
              exclusive discounts.
            </p>

            <form className="newsletter-form">
              <input type="email" placeholder="Your email address" />
              <button type="button" aria-label="Subscribe">
                <Send size={22} />
              </button>
            </form>

            <h4>Download Our App</h4>

            <div className="app-buttons">
              <button type="button">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" style={{ minWidth: "24px" }}>
                  <path d="M17.05 20.28c-.98.95-2.05 1.88-3.08 1.88-1.04 0-1.37-.62-2.52-.62-1.15 0-1.52.61-2.52.65-1.02.04-2.22-.99-3.21-1.96-2.02-1.99-3.56-5.61-3.56-8.99 0-5.36 3.49-8.2 6.9-8.2 1.09 0 2.1.41 2.77.78.68.37 1.29.37 1.76.08.47-.29 1.34-.86 2.65-.86 2.76 0 5.16 2 5.92 4.96-2.92 1.25-3.37 5.04-.55 6.27-.97 2.36-2.21 4.54-3.39 6.01ZM14.96 3.19c.74-.9 1.24-2.15 1.1-3.19-.9.04-2 .61-2.65 1.37-.58.67-1.09 1.94-.95 2.97.98.08 1.98-.49 2.5-1.15Z" />
                </svg>
                <div style={{ textAlign: "left" }}>
                  <small>Download on the</small>
                  <strong>App Store</strong>
                </div>
              </button>

              <button type="button">
                <svg viewBox="0 0 24 24" width="24" height="24" style={{ minWidth: "24px" }}>
                  <path d="M3.609 1.814C3.203 2.235 2.97 2.86 2.97 3.65v16.7c0 .79.233 1.415.639 1.836l.078.077 9.39-9.39v-.187L3.687 1.737l-.078.077Z" fill="#00F0FF" />
                  <path d="M16.516 15.356l-3.438-3.438v-.187l3.438-3.438.093.053 4.072 2.316c1.164.662 1.164 1.748 0 2.41l-4.072 2.316-.093-.053Z" fill="#FFC107" />
                  <path d="M13.172 11.825L3.687 2.34c.48-.483 1.254-.42 2.146.088l10.683 6.079-3.344 3.318Z" fill="#FF3A44" />
                  <path d="M13.172 12.012l3.344 3.318L5.833 21.41c-.892.508-1.666.571-2.146.088l9.485-9.486Z" fill="#00E676" />
                </svg>
                <div style={{ textAlign: "left" }}>
                  <small>GET IT ON</small>
                  <strong>Google Play</strong>
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="footer-benefits">
          <Benefit
            icon={<ShieldCheck />}
            title="Secure Shopping"
            text="Your data is protected"
          />
          <Benefit
            icon={<Truck />}
            title="Fast Delivery"
            text="Quick & reliable shipping"
          />
          <Benefit
            icon={<Award />}
            title="Quality Guarantee"
            text="Products you can trust"
          />
          <Benefit
            icon={<Headphones />}
            title="24/7 Support"
            text="We're here to help"
          />
        </div>

        <div className="footer-bottom">
          <p>© 2026 GOLIMAR Computer Store. All rights reserved.</p>

          <div className="payment-methods">
            <span>
              <svg viewBox="0 0 24 24" width="46" height="46" fill="#ffffff" aria-label="Visa">
                <path d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z" />
              </svg>
            </span>
            <span>
              <svg viewBox="0 0 40 24" width="40" height="24" aria-label="Mastercard">
                <circle cx="15" cy="12" r="10" fill="#EB001B" />
                <circle cx="25" cy="12" r="10" fill="#F79E1B" />
                <path d="M20 5.4c1.8 1.8 2.9 4.3 2.9 6.6s-1.1 4.8-2.9 6.6c-1.8-1.8-2.9-4.3-2.9-6.6s1.1-4.8 2.9-6.6z" fill="#FF5F00" />
              </svg>
            </span>
            <span>
              <svg viewBox="-23 0 302 302" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" preserveAspectRatio="xMidYMid" fill="#000000" width="18" height="18" aria-label="PayPal">
                <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
                <g id="SVGRepo_iconCarrier">
                  <g>
                    <path d="M217.168476,23.5070146 C203.234077,7.62479651 178.045612,0.815753338 145.823355,0.815753338 L52.3030619,0.815753338 C45.7104431,0.815753338 40.1083819,5.6103852 39.0762042,12.1114399 L0.136468302,259.076601 C-0.637664968,263.946149 3.13311322,268.357876 8.06925331,268.357876 L65.804612,268.357876 L80.3050438,176.385849 L79.8555471,179.265958 C80.8877248,172.764903 86.4481659,167.970272 93.0324607,167.970272 L120.46841,167.970272 C174.366398,167.970272 216.569147,146.078116 228.897012,82.7490197 C229.263268,80.8761167 229.579581,79.0531577 229.854273,77.2718188 C228.297683,76.4477414 228.297683,76.4477414 229.854273,77.2718188 C233.525163,53.8646924 229.829301,37.9325302 217.168476,23.5070146" fill="#27346A"></path>
                    <path d="M102.396976,68.8395929 C103.936919,68.1070797 105.651665,67.699203 107.449652,67.699203 L180.767565,67.699203 C189.449511,67.699203 197.548776,68.265236 204.948824,69.4555699 C207.071448,69.7968545 209.127479,70.1880831 211.125242,70.6375799 C213.123006,71.0787526 215.062501,71.5781934 216.943728,72.1275783 C217.884341,72.4022708 218.808307,72.6852872 219.715624,72.9849517 C223.353218,74.2002577 226.741092,75.61534 229.854273,77.2718188 C233.525163,53.8563683 229.829301,37.9325302 217.168476,23.5070146 C203.225753,7.62479651 178.045612,0.815753338 145.823355,0.815753338 L52.2947379,0.815753338 C45.7104431,0.815753338 40.1083819,5.6103852 39.0762042,12.1114399 L0.136468302,259.068277 C-0.637664968,263.946149 3.13311322,268.349552 8.0609293,268.349552 L65.804612,268.349552 L95.8875974,77.5798073 C96.5035744,73.6675208 99.0174265,70.4627756 102.396976,68.8395929 Z" fill="#27346A"></path>
                    <path d="M228.897012,82.7490197 C216.569147,146.069792 174.366398,167.970272 120.46841,167.970272 L93.0241367,167.970272 C86.4398419,167.970272 80.8794007,172.764903 79.8555471,179.265958 L61.8174095,293.621258 C61.1431644,297.883153 64.4394738,301.745495 68.7513129,301.745495 L117.421821,301.745495 C123.182038,301.745495 128.084882,297.550192 128.983876,291.864891 L129.458344,289.384335 L138.631407,231.249423 L139.222412,228.036354 C140.121406,222.351053 145.02425,218.15575 150.784467,218.15575 L158.067979,218.15575 C205.215193,218.15575 242.132193,199.002194 252.920115,143.605884 C257.423406,120.456802 255.092683,101.128442 243.181019,87.5519756 C239.568397,83.4399129 235.081754,80.0437153 229.854273,77.2718188 C229.571257,79.0614817 229.263268,80.8761167 228.897012,82.7490197 L228.897012,82.7490197 Z" fill="#2790C3"></path>
                    <path d="M216.952052,72.1275783 C215.070825,71.5781934 213.13133,71.0787526 211.133566,70.6375799 C209.135803,70.1964071 207.071448,69.8051785 204.957148,69.4638939 C197.548776,68.265236 189.457835,67.699203 180.767565,67.699203 L107.457976,67.699203 C105.651665,67.699203 103.936919,68.1070797 102.4053,68.8479169 C99.0174265,70.4710996 96.5118984,73.6675208 95.8959214,77.5881313 L80.3133678,176.385849 L79.8638711,179.265958 C80.8877248,172.764903 86.4481659,167.970272 93.0324607,167.970272 L120.476734,167.970272 C174.374722,167.970272 216.577471,146.078116 228.905336,82.7490197 C229.271592,80.8761167 229.579581,79.0614817 229.862597,77.2718188 C226.741092,75.623664 223.361542,74.2002577 219.723948,72.9932757 C218.816631,72.6936112 217.892665,72.4022708 216.952052,72.1275783" fill="#1F264F"></path>
                  </g>
                </g>
              </svg>
            </span>
            <span>
              <svg viewBox="0 8.5 24 6.5" xmlns="http://www.w3.org/2000/svg" fill="#ffffff" width="56" height="15" aria-label="American Express">
                <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
                <g id="SVGRepo_iconCarrier">
                  <path fill="#ffffff" fillRule="evenodd" d="M4.31351102,11.9651322 L3.49408345,9.96838176 L2.67933919,11.9651322 L4.31351102,11.9651322 Z M12.1730058,14.1264026 L12.1684736,10.2036046 L10.4324776,14.1264026 L9.38130189,14.1264026 L7.64077369,10.2001299 L7.64077369,14.1264026 L5.20575645,14.1264026 L4.74573489,13.0092074 L2.25300723,13.0092074 L1.78830236,14.1264026 L0.488004966,14.1264026 L2.63190183,9.11768179 L4.41065186,9.11768179 L6.44683267,13.8599073 L6.44683267,9.11768179 L8.40082901,9.11768179 L9.96762165,12.5154962 L11.4069075,9.11768179 L13.4001832,9.11768179 L13.4001832,14.1264026 L12.1730058,14.1264026 Z M15.3055732,13.1015049 L15.3055732,12.104716 L17.9339657,12.104716 L17.9339657,11.0825466 L15.3055732,11.0825466 L15.3055732,10.171719 L18.3071194,10.171719 L19.6166324,11.6317021 L18.2491069,13.1015049 L15.3055732,13.1015049 Z M23.4171068,14.1455801 L21.8614469,14.1455801 L20.3872629,12.4870853 L18.8552174,14.1455801 L14.1129918,14.1455801 L14.1129918,9.13565077 L18.9281863,9.13565077 L20.4011617,10.7778295 L21.9239917,9.13565077 L23.488005,9.13565077 L21.1613628,11.6406155 L23.4171068,14.1455801 Z"></path>
                </g>
              </svg>
            </span>
            <span>
              <svg viewBox="0 0 16 16" width="22" height="22" fill="#ffffff" aria-label="Bitcoin">
                <path d="M5.5 13v1.25c0 .138.112.25.25.25h1a.25.25 0 0 0 .25-.25V13h.5v1.25c0 .138.112.25.25.25h1a.25.25 0 0 0 .25-.25V13h.084c1.992 0 3.416-1.033 3.416-2.82 0-1.502-1.007-2.323-2.186-2.44v-.088c.97-.242 1.683-.974 1.683-2.19C11.997 3.93 10.847 3 9.092 3H9V1.75a.25.25 0 0 0-.25-.25h-1a.25.25 0 0 0-.25.25V3h-.573V1.75a.25.25 0 0 0-.25-.25H5.75a.25.25 0 0 0-.25.25V3l-1.998.011a.25.25 0 0 0-.25.25v.989c0 .137.11.25.248.25l.755-.005a.75.75 0 0 1 .745.75v5.505a.75.75 0 0 1-.75.75l-.748.011a.25.25 0 0 0-.25.25v1c0 .138.112.25.25.25zm1.427-8.513h1.719c.906 0 1.438.498 1.438 1.312 0 .871-.575 1.362-1.877 1.362h-1.28zm0 4.051h1.84c1.137 0 1.756.58 1.756 1.524 0 .953-.626 1.45-2.158 1.45H6.927z" />
              </svg>
            </span>
          </div>

          <button
            type="button"
            className="back-to-top"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div className="footer-column">
      <h3>{title}</h3>
      <div className="footer-title-line"></div>

      <ul>
        {links.map((link) => (
          <li key={link}>
            <a href="#">{link}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Benefit({ icon, title, text }) {
  return (
    <div className="footer-benefit">
      <div className="benefit-icon">{icon}</div>
      <div>
        <h4>{title}</h4>
        <p>{text}</p>
      </div>
    </div>
  );
}


// User Dashboard Sidebar Component
function UserSidebar({ session, setSession }) {
  const navigate = useNavigate();

  const handleLogout = async (e) => {
    if (e) e.preventDefault();
    try {
      await fetch("/logout", {
        headers: {
          "X-SPA-Request": "true"
        }
      });
    } catch (err) {
      console.error("Logout failed", err);
    }

    if (setSession) {
      setSession({ logged_in: false, user: null, loading: false });
    }

    localStorage.removeItem("token");
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    sessionStorage.clear();

    const cookies = document.cookie.split(";");
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i];
      const eqPos = cookie.indexOf("=");
      const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
      document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
      document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=" + window.location.hostname;
    }

    window.location.href = "/login";
  };

  const name = session.user?.full_name || "Customer User";
  const email = session.user?.email || "customer@example.com";

  return (
    <aside class="dashboard-sidebar">
      <div class="dashboard-user-box">
        <div class="dashboard-avatar">
          {name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h3>{name}</h3>
          <p>{email}</p>
        </div>
      </div>

      <nav className="dashboard-menu">
        <Link to="/dashboard">
          <span>
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <rect x="3" y="3" width="7" height="9"></rect>
              <rect x="14" y="3" width="7" height="5"></rect>
              <rect x="14" y="12" width="7" height="9"></rect>
              <rect x="3" y="16" width="7" height="5"></rect>
            </svg>
          </span> Dashboard
        </Link>
        <Link to="/orders">
          <span>
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
              <polygon points="12 22.08 12 12 3 6.92 3 17.08 12 22.08"></polygon>
              <polygon points="12 22.08 12 12 21 6.92 21 17.08 12 22.08"></polygon>
              <polygon points="12 12 3 6.92 12 1.84 21 6.92 12 12"></polygon>
            </svg>
          </span> My Orders
        </Link>
        <Link to="/wishlist">
          <span>
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </span> Wishlist
        </Link>
        <Link to="/addresses">
          <span>
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
          </span> Addresses
        </Link>
        <Link to="/account">
          <span>
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </span> Account Details
        </Link>
        <Link to="/change-password">
          <span>
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </span> Change Password
        </Link>
        <Link to="/support">
          <span>
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
            </svg>
          </span> Support Tickets
        </Link>
        <a href="/logout" onClick={handleLogout} className="logout-link">
          <span>
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </span> Logout
        </a>
      </nav>
    </aside>
  );
}

// Admin Sidebar Component
function AdminSidebar({ setSession }) {
  const navigate = useNavigate();

  const handleLogout = async (e) => {
    if (e) e.preventDefault();
    try {
      await fetch("/logout", {
        headers: {
          "X-SPA-Request": "true"
        }
      });
    } catch (err) {
      console.error("Logout failed", err);
    }

    if (setSession) {
      setSession({ logged_in: false, user: null, loading: false });
    }

    localStorage.removeItem("token");
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    sessionStorage.clear();

    const cookies = document.cookie.split(";");
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i];
      const eqPos = cookie.indexOf("=");
      const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
      document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
      document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=" + window.location.hostname;
    }

    window.location.href = "/login";
  };

  return (
    <aside class="admin-sidebar">
      <div class="admin-brand">
        <div class="admin-brand-icon">A</div>
        <div>
          <h2>Admin Panel</h2>
          <p>Golimar Store</p>
        </div>
      </div>

      <nav class="admin-menu">
        <Link to="/admin">Dashboard</Link>
        <Link to="/admin/users">Users</Link>
        <Link to="/admin/products">Products</Link>
        <Link to="/admin/sliders">Slider</Link>
        <Link to="/admin/categories">Categories</Link>
        <Link to="/admin/orders">Orders</Link>
        <Link to="/admin/comments">Comments</Link>
        <Link to="/admin/tickets">Tickets</Link>
        <Link to="/admin/settings">Settings</Link>
      </nav>

      <div class="admin-sidebar-footer">
        <a href="/logout" onClick={handleLogout} class="logout-link">
          <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: "20px", display: "inline" }}>
            <path d="M15 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3"></path>
            <path d="M10 17l5-5-5-5"></path>
            <path d="M15 12H3"></path>
          </svg>
          <span>Logout</span>
        </a>
      </div>
    </aside>
  );
}

// Layout Wrappers
function PublicLayout({ session, children }) {
  return (
    <>
      <Header session={session} />
      <Navbar />
      {children}
      <Footer />
    </>
  );
}


// Reusable Protected Route Component
function ProtectedRoute({ session, requireAdmin, children }) {
  const location = useLocation();
  if (session.loading) {
    return <Loader />;
  }
  if (!session.logged_in) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }
  if (requireAdmin && (!session.user || session.user.is_admin !== 1)) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function UserLayout({ session, setSession, children }) {
  if (session.loading) {
    return <Loader />;
  }
  if (!session.logged_in) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <Header session={session} />
      <Navbar />
      <main class="user-dashboard-page">
        <div class="container">
          <div class="breadcrumb">
            <Link to="/">Home</Link>
            <span>›</span>
            <Link to="/dashboard">My Account</Link>
            <span>›</span>
            <p>Dashboard</p>
          </div>

          <section class="dashboard-layout">
            <UserSidebar session={session} setSession={setSession} />
            <section class="dashboard-content">
              {children}
            </section>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

function AdminLayout({ session, setSession, children }) {
  if (session.loading) {
    return <Loader />;
  }
  if (!session.logged_in || !session.user || session.user.is_admin !== 1) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div class="admin-layout">
      <AdminSidebar setSession={setSession} />
      <main class="admin-main">
        <div class="admin-container">
          {children}
        </div>
      </main>
    </div>
  );
}

// Loading Fallback Component
const Loader = () => (
  <div className="flex justify-center items-center h-96 w-full page-transition">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
  </div>
);

export default function App() {
  const [session, setSession] = useState({ logged_in: false, user: null, loading: true });

  return (
    <NotificationProvider>
      <ConfirmDeleteProvider>
        <AuthContext.Provider value={{ session, setSession }}>
          <BrowserRouter>
            <SessionSync onSessionUpdate={setSession} />
          <Suspense fallback={<Loader />}>
            <Routes>
              {/* Public Page Routes */}
              <Route path="/" element={<PublicLayout session={session}><Home /></PublicLayout>} />
              <Route path="/products" element={<PublicLayout session={session}><Products /></PublicLayout>} />
              <Route path="/products/:slug" element={<PublicLayout session={session}><ProductDetail /></PublicLayout>} />
              <Route path="/categories" element={<PublicLayout session={session}><Categories /></PublicLayout>} />
              <Route path="/category/:slug" element={<PublicLayout session={session}><CategoryDetail /></PublicLayout>} />
              <Route path="/search" element={<PublicLayout session={session}><Search /></PublicLayout>} />
              <Route path="/compare" element={<PublicLayout session={session}><Compare /></PublicLayout>} />
              <Route path="/wishlist" element={<PublicLayout session={session}><Wishlist /></PublicLayout>} />
              <Route path="/cart" element={<PublicLayout session={session}><Cart /></PublicLayout>} />
              <Route path="/checkout" element={<ProtectedRoute session={session}><PublicLayout session={session}><Checkout /></PublicLayout></ProtectedRoute>} />
              <Route path="/brands" element={<PublicLayout session={session}><Brands /></PublicLayout>} />
              <Route path="/brand-detail" element={<PublicLayout session={session}><BrandDetail /></PublicLayout>} />
              <Route path="/about" element={<PublicLayout session={session}><About /></PublicLayout>} />
              <Route path="/contact-us" element={<PublicLayout session={session}><Contact /></PublicLayout>} />
              <Route path="/faq" element={<PublicLayout session={session}><Faq /></PublicLayout>} />
              <Route path="/terms" element={<PublicLayout session={session}><Terms /></PublicLayout>} />
              <Route path="/sitemap" element={<PublicLayout session={session}><Sitemap /></PublicLayout>} />
              <Route path="/track-order" element={<PublicLayout session={session}><TrackOrder /></PublicLayout>} />
              <Route path="/blog" element={<PublicLayout session={session}><Blog /></PublicLayout>} />
              <Route path="/blog-post" element={<PublicLayout session={session}><BlogPost /></PublicLayout>} />

              {/* Auth Page Routes (No Header/Footer Layout) */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* User Dashboard Routes */}
              <Route path="/dashboard" element={<ProtectedRoute session={session}><UserLayout session={session} setSession={setSession}><UserDashboard /></UserLayout></ProtectedRoute>} />
              <Route path="/orders" element={<ProtectedRoute session={session}><UserLayout session={session} setSession={setSession}><UserOrders /></UserLayout></ProtectedRoute>} />
              <Route path="/order-detail" element={<ProtectedRoute session={session}><UserLayout session={session} setSession={setSession}><UserOrderDetail /></UserLayout></ProtectedRoute>} />
              <Route path="/addresses" element={<ProtectedRoute session={session}><UserLayout session={session} setSession={setSession}><UserAddresses /></UserLayout></ProtectedRoute>} />
              <Route path="/account" element={<ProtectedRoute session={session}><UserLayout session={session} setSession={setSession}><UserAccount /></UserLayout></ProtectedRoute>} />
              <Route path="/change-password" element={<ProtectedRoute session={session}><UserLayout session={session} setSession={setSession}><UserChangePassword /></UserLayout></ProtectedRoute>} />
              <Route path="/support" element={<ProtectedRoute session={session}><UserLayout session={session} setSession={setSession}><UserSupport /></UserLayout></ProtectedRoute>} />
              <Route path="/support/:id" element={<ProtectedRoute session={session}><UserLayout session={session} setSession={setSession}><UserSupportShow /></UserLayout></ProtectedRoute>} />

              {/* Admin Dashboard Panel Routes */}
              <Route path="/admin" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminDashboard /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/settings" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminSettings /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/categories" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminCategories /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/categories/create" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminCategoriesCreate /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/categories/:id/edit" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminCategoriesEdit /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/products" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminProducts /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/products/create" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminProductsCreate /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/products/:id/edit" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminProductsEdit /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/sliders" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminSliders /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/sliders/create" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminSlidersCreate /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/sliders/:id/edit" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminSlidersEdit /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/orders" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminOrders /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/orders/:id" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminOrdersShow /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminUsers /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/users/create" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminUsersCreate /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/users/:id/edit" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminUsersEdit /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/comments" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminComments /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/comments/:id/edit" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminCommentsEdit /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/tickets" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminTickets /></AdminLayout></ProtectedRoute>} />
              <Route path="/admin/tickets/:id" element={<ProtectedRoute session={session} requireAdmin={true}><AdminLayout session={session} setSession={setSession}><AdminTicketsShow /></AdminLayout></ProtectedRoute>} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthContext.Provider>
      </ConfirmDeleteProvider>
    </NotificationProvider>
  );
}
