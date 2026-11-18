import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, "index.html"),
        login: resolve(import.meta.dirname, "login.html"),
        register: resolve(import.meta.dirname, "register.html"),
        addProduct: resolve(import.meta.dirname, "add-product.html"),
        productDetail: resolve(import.meta.dirname, "product-detail.html"),
        profile: resolve(import.meta.dirname, "profile.html"),
        ratings: resolve(import.meta.dirname, "ratings.html"),
      },
    },
  },
});