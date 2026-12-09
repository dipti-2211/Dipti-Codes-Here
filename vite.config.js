import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createContactApp } from "./server/contact.js";

function mountContact(server) {
  server.middlewares.use("/api/contact", createContactApp());
}

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  plugins: [react(), {
    name: "portfolio-contact",
    configureServer: mountContact,
    configurePreviewServer: mountContact,
  }],
});
