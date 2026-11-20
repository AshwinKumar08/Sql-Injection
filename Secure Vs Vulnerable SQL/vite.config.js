import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:2000",
        changeOrigin: true
      },
      "/static": {
        target: "http://localhost:2000",
        changeOrigin: true
      },
      // Proxy frontend page content fetches to the Flask development server
      "^/(login|signup|logout|admin|dashboard|orders|addresses|account|change-password|support|products|product-detail|categories|search|compare|wishlist|cart|checkout|about|contact-us|faq|terms|sitemap|track-order|blog|blog-post)": {
        target: "http://localhost:2000",
        changeOrigin: true
      }
    }
  }
});
