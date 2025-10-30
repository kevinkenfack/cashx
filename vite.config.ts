import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "0.0.0.0",
    port: 8080,
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      devOptions: {
        enabled: true,
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jsx,json,jpg,jpeg,webp}']
      },
      includeAssets: ['favicon.png', 'logo_192.png', 'logo_512.png', '1.png', '2.png', '3.png'],
      manifest: {
        name: "CashX",
        short_name: "CashX",
        description: "Application complète de gestion des finances personnelles. Suivez vos revenus, dépenses, budgets et comptes en toute simplicité.",
        theme_color: "#10b77f",
        start_url: "/dashboard",
        background_color: "#F8FAFC",
        display: "standalone",
        scope: "/",
        icons: [
          {
            src: "/logo_192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "maskable any"
          },
          {
            src: "/logo_512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable any"
          },
        ],
        screenshots: [
          {
            src: "/screenshoot/1.png",
            sizes: "1080x1920",
            type: "image/png",
            form_factor: "narrow"
          },
          {
            src: "/screenshoot/2.png",
            sizes: "1080x1920",
            type: "image/png",
            form_factor: "narrow"
          },
          {
            src: "/screenshoot/3.png",
            sizes: "1080x1920",
            type: "image/png",
            form_factor: "narrow"
          }
        ],
      }
    }),
    mode === "development" && componentTagger()
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));