// import { defineConfig } from "vitest/config";
// import react from "@vitejs/plugin-react";
// import tailwindcss from "@tailwindcss/vite";
// export default defineConfig({
//   root: "frontend",
//   plugins: [react(), tailwindcss()],
//   test: {
//     environment: "jsdom",
//     setupFiles: "./tests/setup.ts",
//     include: ["./tests/**/*.test.tsx", "./tests/**/*.test.ts"],
//   },
// });



import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
