import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true }, // para que "@/lib/..." funcione igual que en Next
  test: {
    environment: "node", // los tests de componentes piden jsdom con un comentario al principio del archivo
  },
});
