import { defineConfig } from "tsup";

export default defineConfig({
  noExternal: ["@repo/shared"]
});
