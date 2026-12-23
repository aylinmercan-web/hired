import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves the app from /hired/
export default defineConfig({
  base: "/hired/",
  plugins: [react()]
});
