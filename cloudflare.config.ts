import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "oxc-rs",
    compatibilityDate: "2026-09-08",
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
    previewUrls: true,
  },
});
