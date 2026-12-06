import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** One HTML file per page; each loads src/pages/<name>.tsx. */
const pages = {
  home: "index.html",
  about: "about/index.html",
  team: "team/index.html",
  events: "events/index.html",
  founding: "events/founding/index.html",
  alma: "alma/index.html",
  join: "join/index.html",
  notfound: "404.html",
};

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([name, file]) => [name, path.resolve(__dirname, file)])),
    },
  },
});
