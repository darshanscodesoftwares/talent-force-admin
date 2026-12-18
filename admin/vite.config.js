import { existsSync, readFileSync } from "node:fs";
import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { publicMediaPath } from "./src/devMedia.js";

const allowedHosts = ["throbbing-gown-extrude.ngrok-free.dev"];

export default defineConfig(({ command, mode, isPreview }) => {
  const dev = command === "serve" && !isPreview;
  const apiTarget = dev && loadEnv(mode, process.cwd()).VITE_API_BASE_URL;
  const cert = new URL("./.dev-https/lan.crt", import.meta.url);
  const key = new URL("./.dev-https/lan.key", import.meta.url);
  const https = dev && existsSync(cert) && existsSync(key)
    ? { cert: readFileSync(cert), key: readFileSync(key) }
    : undefined;

  return {
    plugins: [react()],
    base: "/",
    ...(apiTarget && {
      define: {
        "import.meta.env.VITE_API_BASE_URL": JSON.stringify(""),
        "import.meta.env.VITE_DEV_MEDIA_ORIGIN": JSON.stringify(new URL(apiTarget).origin),
      },
    }),
    server: {
      host: "0.0.0.0",
      allowedHosts,
      https,
      ...(apiTarget && {
        proxy: {
          [publicMediaPath.source]: { target: apiTarget, changeOrigin: true },
          "/api": {
            target: apiTarget,
            changeOrigin: true,
            configure(proxy) {
              proxy.on("proxyReq", (outgoing, incoming) => {
                const { origin, host, ":authority": authority, "sec-fetch-site": fetchSite } = incoming.headers;
                const requestHost = host || authority;
                const protocol = incoming.socket.encrypted ? "https" : "http";
                if ((!fetchSite || fetchSite === "same-origin") &&
                    requestHost && origin === `${protocol}://${requestHost}`) {
                  outgoing.removeHeader("Origin");
                }
              });
            },
          },
        },
      }),
    },
    preview: { host: "0.0.0.0", port: 5173, allowedHosts },
  };
});
