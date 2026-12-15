import { defineConfig } from "astro/config";
export default defineConfig({
  base: process.env.PAGE_BASE || "/",
  devToolbar: { enabled: false },
});
