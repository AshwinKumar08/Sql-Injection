import React, { useState, useEffect, useRef, useContext, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../App";
import { useNotification } from "./NotificationContext";
import { useConfirmDelete } from "./ConfirmDeleteContext";

const SkeletonLoader = () => {
  return (
    <div className="container mx-auto p-6 space-y-6 page-transition">
      <div className="flex justify-between items-center mb-6">
        <div className="skeleton h-8 w-1/4"></div>
        <div className="skeleton h-8 w-20"></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="skeleton h-60 rounded-xl hidden lg:block"></div>
        <div className="skeleton h-60 rounded-xl lg:col-span-3"></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton h-72 rounded-xl"></div>
        ))}
      </div>
    </div>
  );
};

export default function BasePage({ url }) {
  const { setSession } = useContext(AuthContext) || {};
  const { showSuccess, showError, showWarning, showInfo } = useNotification() || {};
  const { confirmDelete } = useConfirmDelete() || {};
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const handleResponseHeaders = useCallback((response) => {
    if (!response) return;
    const flashHeader = response.headers.get("X-Flash-Messages");
    if (flashHeader) {
      try {
        const flashes = JSON.parse(flashHeader);
        flashes.forEach(({ category, message }) => {
          const cat = category.toLowerCase();
          if (cat === "success") {
            showSuccess?.(message);
          } else if (cat === "error") {
            showError?.(message);
          } else if (cat === "warning") {
            showWarning?.(message);
          } else if (cat === "info") {
            showInfo?.(message);
          } else {
            // Heuristic for default "message" category
            const msg_lower = message.toLowerCase();
            const success_keywords = ["success", "successful", "successfully", "approved", "created", "updated", "deleted"];
            if (success_keywords.some(kw => msg_lower.includes(kw))) {
              showSuccess?.(message);
            } else {
              showError?.(message);
            }
          }
        });
      } catch (err) {
        console.error("Failed to parse flash messages header", err);
      }
    }
  }, [showSuccess, showError, showWarning, showInfo]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const fetchPage = async () => {
      try {
        const targetUrl = url || location.pathname;
        const fullUrl = targetUrl + location.search;
        const response = await fetch(fullUrl, {
          headers: {
            "X-SPA-Request": "true",
          },
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            showError?.("Unauthorized request.");
          } else if (response.status >= 500) {
            showError?.("Server error occurred.");
          } else {
            showError?.("Failed to load page.");
          }
          throw new Error("Page not found");
        }

        handleResponseHeaders(response);

        const text = await response.text();
        if (active) {
          setHtml(text);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          if (!err.message || err.message.includes("fetch") || err.message.includes("Network")) {
            showError?.("Network connection lost.");
          }
          setHtml(
            `<div class="container mx-auto p-12 text-center space-y-4">
              <h2 class="text-2xl font-bold text-red-500">Failed to load content</h2>
              <p class="text-slate-500">Please check your network and try again.</p>
              <button onclick="window.location.reload()" class="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg transition-colors">
                Retry
              </button>
            </div>`
          );
          setLoading(false);
        }
      }
    };

    fetchPage();

    return () => {
      active = false;
    };
  }, [url, location.pathname, location.search, handleResponseHeaders, showError]);

  useEffect(() => {
    if (loading || !containerRef.current) return;

    // Intercept Links
    const links = containerRef.current.querySelectorAll("a");
    links.forEach((link) => {
      const href = link.getAttribute("href");
      const target = link.getAttribute("target");
      if (
        href &&
        (!target || target === "_self") &&
        !href.startsWith("http") &&
        !href.startsWith("#") &&
        !href.startsWith("javascript:") &&
        href !== "/logout"
      ) {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          navigate(href);
        });
      }
    });

    // Intercept Forms
    const forms = containerRef.current.querySelectorAll("form");
    
    const submitForm = async (form, submitter) => {
      setLoading(true);

      const formData = new FormData(form);
      const action = form.getAttribute("action") || window.location.pathname;
      const method = form.getAttribute("method") || "POST";

      try {
        // If the form has a submit button that was clicked, append its value
        if (submitter && submitter.name) {
          formData.append(submitter.name, submitter.value);
        }

        const response = await fetch(action, {
          method: method.toUpperCase(),
          headers: {
            "X-SPA-Request": "true",
          },
          body: method.toUpperCase() === "GET" ? undefined : formData,
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            showError?.("Unauthorized request.");
          } else if (response.status >= 500) {
            showError?.("Server error occurred.");
          } else {
            showError?.("Failed to process request.");
          }
        }

        handleResponseHeaders(response);

        // Check if response URL has changed (redirect)
        const responseUrl = new URL(response.url);
        const relativePath = responseUrl.pathname + responseUrl.search;

        // If redirected, navigate to redirected page
        if (responseUrl.pathname !== location.pathname) {
          if (setSession) {
            setSession(prev => ({ ...prev, loading: true }));
            try {
              const statusRes = await fetch("/api/auth/status", {
                credentials: "include",
                headers: { "X-SPA-Request": "true" }
              });
              if (statusRes.ok) {
                const statusData = await statusRes.json();
                setSession({ ...statusData, loading: false });
              } else {
                setSession({ logged_in: false, user: null, loading: false });
              }
            } catch (err) {
              console.error("Session sync failed after redirect", err);
              setSession({ logged_in: false, user: null, loading: false });
            }
          }
          navigate(relativePath);
        } else {
          const text = await response.text();
          setHtml(text);
          setLoading(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } catch (err) {
        console.error("Form submission failed", err);
        setLoading(false);
        showError?.("Failed to process action.");
      }
    };

    forms.forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();

        // If form has delete indicator class, open React Confirmation Modal first
        if (form.classList.contains("delete-form") || form.classList.contains("delete-comment-form")) {
          confirmDelete?.({
            title: form.dataset.deleteTitle || "Are you sure?",
            text: form.dataset.deleteText || "This action cannot be undone.",
            onConfirm: () => {
              submitForm(form, e.submitter);
            }
          });
        } else {
          submitForm(form, e.submitter);
        }
      });
    });

    // Intercept Add to Cart clicks (.add-cart-btn on product details page)
    const addCartBtns = containerRef.current.querySelectorAll(".add-cart-btn");
    addCartBtns.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        
        const titleEl = containerRef.current.querySelector(".product-info h1");
        const priceEl = containerRef.current.querySelector(".product-price-box strong");
        const imageEl = containerRef.current.querySelector(".product-gallery .product-main-image img") || containerRef.current.querySelector(".product-main-image img");
        const categoryEl = containerRef.current.querySelector(".product-category");
        const qtyEl = containerRef.current.querySelector(".quantity-box input");
        
        if (!titleEl || !priceEl) return;
        
        const title = titleEl.innerText.trim();
        const price = priceEl.innerText.trim();
        const image = imageEl ? imageEl.src : "";
        const category = categoryEl ? categoryEl.innerText.trim() : "Product";
        const quantity = qtyEl ? (parseInt(qtyEl.value) || 1) : 1;
        
        // Options selected (RAM, SSD, etc)
        const activeOptions = [];
        containerRef.current.querySelectorAll(".option-buttons button.active").forEach(opt => {
          activeOptions.push(opt.innerText.trim());
        });
        const options = activeOptions.join(" / ");
        
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");
        const existingIdx = cart.findIndex(item => item.title === title && item.options === options);
        if (existingIdx > -1) {
          cart[existingIdx].quantity += quantity;
        } else {
          cart.push({ title, price, image, category, options, quantity });
        }
        
        localStorage.setItem("cart", JSON.stringify(cart));
        window.dispatchEvent(new Event("cart-updated"));
        
        // Button feedback
        const originalText = btn.innerText;
        btn.innerText = "✓ Added to Cart";
        btn.style.background = "#10b981";
        btn.style.color = "white";
        setTimeout(() => {
          btn.innerText = originalText;
          btn.style.background = "";
          btn.style.color = "";
        }, 1500);
      });
    });

    // Intercept Grid/List Card Cart clicks across different card designs
    const cardSelectors = [
      ".product-card",
      ".brand-product-card",
      ".category-product-card",
      ".search-product-card",
      ".wishlist-card"
    ];
    
    cardSelectors.forEach(selector => {
      const cards = containerRef.current.querySelectorAll(selector);
      cards.forEach(card => {
        // Find the button (either has .cart-btn class, or is a button with Add to Cart / cart icon)
        const btn = card.querySelector(".cart-btn") || card.querySelector("button");
        if (!btn) return;
        
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          
          const titleEl = card.querySelector("h3 a") || card.querySelector("h3") || card.querySelector("h2 a") || card.querySelector("h2");
          const priceEl = card.querySelector("strong");
          const imageEl = card.querySelector("img");
          const categoryEl = card.querySelector("small");
          
          if (!titleEl || !priceEl) return;
          
          const title = titleEl.innerText.trim();
          const price = priceEl.innerText.trim();
          const image = imageEl ? imageEl.src : "";
          const category = categoryEl ? categoryEl.innerText.trim() : "Product";
          
          const cart = JSON.parse(localStorage.getItem("cart") || "[]");
          const existingIdx = cart.findIndex(item => item.title === title && item.options === "");
          if (existingIdx > -1) {
            cart[existingIdx].quantity += 1;
          } else {
            cart.push({ title, price, image, category, options: "", quantity: 1 });
          }
          
          localStorage.setItem("cart", JSON.stringify(cart));
          window.dispatchEvent(new Event("cart-updated"));
          
          // Button feedback
          const originalHTML = btn.innerHTML;
          const originalBg = btn.style.background;
          const originalTransform = btn.style.transform;
          const originalColor = btn.style.color;
          const hasSvg = btn.querySelector("svg");

          if (hasSvg || btn.classList.contains("cart-btn")) {
            btn.innerHTML = `
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="width: 18px; height: 18px;">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            `;
            btn.style.background = "#10b981";
            btn.style.color = "#ffffff";
            btn.style.transform = "scale(1.15)";
            
            setTimeout(() => {
              btn.innerHTML = originalHTML;
              btn.style.background = originalBg;
              btn.style.color = originalColor;
              btn.style.transform = originalTransform;
            }, 1500);
          } else {
            // Text-based button (like in search page)
            const originalText = btn.innerText;
            btn.innerText = "✓ Added";
            btn.style.background = "#10b981";
            btn.style.color = "white";
            btn.style.transform = "scale(1.05)";
            
            setTimeout(() => {
              btn.innerText = originalText;
              btn.style.background = originalBg;
              btn.style.color = originalColor;
              btn.style.transform = originalTransform;
            }, 1500);
          }
        });
      });
    });

    // Intercept Wishlist button clicks
    const wishlistBtns = containerRef.current.querySelectorAll(".wishlist-btn");
    wishlistBtns.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        
        const titleEl = containerRef.current.querySelector(".product-info h1");
        const priceEl = containerRef.current.querySelector(".product-price-box strong");
        const imageEl = containerRef.current.querySelector(".product-main-image img");
        const categoryEl = containerRef.current.querySelector(".product-category");
        
        if (!titleEl || !priceEl) return;
        
        const title = titleEl.innerText.trim();
        const price = priceEl.innerText.trim();
        const image = imageEl ? imageEl.src : "";
        const category = categoryEl ? categoryEl.innerText.trim() : "Product";
        
        const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
        const existingIdx = wishlist.findIndex(item => item.title === title);
        
        if (existingIdx === -1) {
          wishlist.push({ title, price, image, category });
          localStorage.setItem("wishlist", JSON.stringify(wishlist));
          window.dispatchEvent(new Event("wishlist-updated"));
          
          btn.style.color = "#ef4444";
          btn.style.borderColor = "#ef4444";
        } else {
          wishlist.splice(existingIdx, 1);
          localStorage.setItem("wishlist", JSON.stringify(wishlist));
          window.dispatchEvent(new Event("wishlist-updated"));
          
          btn.style.color = "";
          btn.style.borderColor = "";
        }
      });
    });

    // Dynamic Cart Page populating
    if (location.pathname === "/cart") {
      const renderCart = () => {
        const cartItemsContainer = containerRef.current.querySelector(".cart-items");
        const cartSummaryContainer = containerRef.current.querySelector(".cart-summary");
        const cartLayoutContainer = containerRef.current.querySelector(".cart-layout");
        
        if (!cartItemsContainer || !cartSummaryContainer) return;
        
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");
        
        if (cart.length === 0) {
          cartItemsContainer.innerHTML = `
            <div style="text-align: center; padding: 48px 0;">
              <div style="display: flex; justify-content: center; margin-bottom: 20px; color: #9ca8bd;">
                <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
              </div>
              <h2 style="font-size: 20px; font-weight: bold; margin-top: 16px; color: #1f2937;">Your cart is empty</h2>
              <p style="color: #6b7280; margin-top: 8px;">Add some products to your cart to see them here!</p>
            </div>
          `;
          cartSummaryContainer.style.display = "none";
          if (cartLayoutContainer) {
            cartLayoutContainer.style.gridTemplateColumns = "1fr";
          }
          return;
        }
        
        cartSummaryContainer.style.display = "block";
        if (cartLayoutContainer) {
          cartLayoutContainer.style.gridTemplateColumns = "";
        }
        
        cartItemsContainer.innerHTML = cart.map((item, idx) => `
          <div class="cart-item" data-index="${idx}">
            <div class="cart-product-image">
              <img src="${item.image}" alt="${item.title}">
            </div>
            <div class="cart-product-info">
              <small>${item.category}</small>
              <h2>${item.title}</h2>
              <p>${item.options || ""}</p>
              <button class="remove-cart-item">Remove</button>
            </div>
            <div class="cart-quantity">
              <button class="qty-minus">-</button>
              <input type="text" value="${item.quantity}" readonly>
              <button class="qty-plus">+</button>
            </div>
            <div class="cart-price">
              <strong>$${(parseFloat(item.price.replace(/[^0-9.]/g, "")) * item.quantity).toFixed(2)}</strong>
            </div>
          </div>
        `).join("");
        
        const subtotal = cart.reduce((sum, item) => {
          const priceVal = parseFloat(item.price.replace(/[^0-9.]/g, "")) || 0;
          return sum + (priceVal * item.quantity);
        }, 0);
        
        const shipping = subtotal > 99 ? "Free" : "$9.99";
        const shippingCost = subtotal > 99 ? 0 : 9.99;
        const total = subtotal + shippingCost;
        
        cartSummaryContainer.innerHTML = `
          <h3>Order Summary</h3>
          <div class="summary-row">
            <span>Subtotal</span>
            <strong>$${subtotal.toFixed(2)}</strong>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <strong>${shipping}</strong>
          </div>
          <div class="summary-row">
            <span>Discount</span>
            <strong>-$0.00</strong>
          </div>
          <div class="coupon-box">
            <input type="text" placeholder="Coupon code">
            <button class="apply-coupon-btn">Apply</button>
          </div>
          <div class="summary-total">
            <span>Total</span>
            <strong>$${total.toFixed(2)}</strong>
          </div>
          <button class="checkout-btn">
            <a href="/checkout">Proceed to Checkout</a>
          </button>
          <button class="clear-cart-btn" style="margin-top: 12px; width: 100%; height: 48px; border: 1px solid #dce3ec; border-radius: 8px; background: white; font-weight: 700; cursor: pointer; transition: 0.2s ease;">
            Clear Cart
          </button>
        `;
        
        // Bind item quantity triggers
        cartItemsContainer.querySelectorAll(".cart-item").forEach(card => {
          const idx = parseInt(card.getAttribute("data-index"));
          
          card.querySelector(".qty-minus").addEventListener("click", () => {
            if (cart[idx].quantity > 1) {
              cart[idx].quantity -= 1;
              localStorage.setItem("cart", JSON.stringify(cart));
              window.dispatchEvent(new Event("cart-updated"));
              renderCart();
            }
          });
          
          card.querySelector(".qty-plus").addEventListener("click", () => {
            cart[idx].quantity += 1;
            localStorage.setItem("cart", JSON.stringify(cart));
            window.dispatchEvent(new Event("cart-updated"));
            renderCart();
          });
          
          card.querySelector(".remove-cart-item").addEventListener("click", () => {
            cart.splice(idx, 1);
            localStorage.setItem("cart", JSON.stringify(cart));
            window.dispatchEvent(new Event("cart-updated"));
            renderCart();
          });
        });
        
        cartSummaryContainer.querySelector(".checkout-btn").addEventListener("click", (e) => {
          e.preventDefault();
          navigate("/checkout");
        });
        
        cartSummaryContainer.querySelector(".clear-cart-btn").addEventListener("click", () => {
          localStorage.removeItem("cart");
          window.dispatchEvent(new Event("cart-updated"));
          renderCart();
        });
      };
      
      renderCart();
    }

    // Dynamic Checkout Page populating
    if (location.pathname === "/checkout") {
      const renderCheckout = () => {
        const checkoutSummary = containerRef.current.querySelector(".checkout-summary");
        if (!checkoutSummary) return;
        
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");
        
        const productsHtml = cart.map(item => `
          <div class="checkout-product">
            <img src="${item.image}" alt="${item.title}">
            <div>
              <strong>${item.title}</strong>
              <span>Qty: ${item.quantity}</span>
            </div>
            <p>$${(parseFloat(item.price.replace(/[^0-9.]/g, "")) * item.quantity).toFixed(2)}</p>
          </div>
        `).join("");
        
        const subtotal = cart.reduce((sum, item) => {
          const priceVal = parseFloat(item.price.replace(/[^0-9.]/g, "")) || 0;
          return sum + (priceVal * item.quantity);
        }, 0);
        
        const shipping = subtotal > 99 ? "Free" : "$9.99";
        const shippingCost = subtotal > 99 ? 0 : 9.99;
        const total = subtotal + shippingCost;
        
        checkoutSummary.innerHTML = `
          <h3>Order Summary</h3>
          ${productsHtml}
          <div class="summary-line" style="margin-top: 16px;">
            <span>Subtotal</span>
            <strong>$${subtotal.toFixed(2)}</strong>
          </div>
          <div class="summary-line">
            <span>Shipping</span>
            <strong>${shipping}</strong>
          </div>
          <div class="summary-line">
            <span>Tax</span>
            <strong>$0.00</strong>
          </div>
          <div class="checkout-total">
            <span>Total</span>
            <strong>$${total.toFixed(2)}</strong>
          </div>
          <button class="place-order-btn">
            Place Order
          </button>
          <p class="secure-note">
            <svg class="secure-lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg> Your payment information is secure and encrypted.
          </p>
        `;
        
        // Handle place order click
        checkoutSummary.querySelector(".place-order-btn").addEventListener("click", (e) => {
          e.preventDefault();
          alert("Order placed successfully! Thank you for shopping with GOLIMAR.");
          localStorage.removeItem("cart");
          window.dispatchEvent(new Event("cart-updated"));
          navigate("/");
        });
      };
      
      renderCheckout();
    }

    // Execute scripts in container
    const scripts = containerRef.current.querySelectorAll("script");
    scripts.forEach((oldScript) => {
      const newScript = document.createElement("script");
      if (oldScript.src) {
        newScript.src = oldScript.src;
      } else {
        newScript.textContent = oldScript.textContent;
      }
      document.body.appendChild(newScript);
      newScript.remove(); // Clean up script tag immediately after execution
    });

  }, [html, loading, navigate, location.pathname]);

  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <div
      ref={containerRef}
      className="page-transition"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
