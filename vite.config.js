import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { defineConfig, normalizePath } from "vite";
import react from "@vitejs/plugin-react";

const soundsDirectory = normalizePath(fileURLToPath(new URL("./src/assets/sounds/", import.meta.url)));
const inlineWav = {
  name: "inline-wav",
  enforce: "pre",
  async load(id) {
    const [file, query] = id.split("?");
    if (!file.startsWith(soundsDirectory) || !file.endsWith(".wav") || !new URLSearchParams(query).has("inline")) return;
    this.addWatchFile(file);
    const wav = await readFile(file);
    return `export default "data:audio/wav;base64,${wav.toString("base64")}";`;
  },
};

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  plugins: [inlineWav, react()],
  server: { watch: { ignored: ["**/dist/**"] } },
});
