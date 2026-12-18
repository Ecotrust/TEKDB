import { defineConfig } from "vite";
import { reactRouter } from "@react-router/dev/vite";

const apiProxyTarget =
  process.env.VITE_API_PROXY_TARGET ||
  process.env.VITE_API_BASE_URL ||
  "http://localhost:8000";

const djangoProxy = {
  target: apiProxyTarget,
  changeOrigin: true,
  secure: false,
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [reactRouter()],
  server: {
    proxy: {
      // forward API calls and Django-served assets to the Django dev server
      "/api": djangoProxy,
      "/static": djangoProxy,
      "/media": djangoProxy,
    },
  },
});
