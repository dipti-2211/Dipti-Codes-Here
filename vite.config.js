import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Let the browser prepare the sound samples while the React app downloads.
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          sounds: ["./src/utils/keySounds.js"],
          main: ["vite/modulepreload-polyfill", "./src/main.jsx"],
        },
      },
    },
  },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  plugins: [react()],
  server: { watch: { ignored: ["**/dist/**"] } },
});
