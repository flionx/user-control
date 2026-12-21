import * as tailwindPlugin from "prettier-plugin-tailwindcss";

export default {
  trailingComma: "none",
  printWidth: 100,
  tabWidth: 2,
  plugins: [tailwindPlugin],
  overrides: [
    {
      files: ["*.yml", "*.yaml"],
      options: {
        tabWidth: 2,
        useTabs: false
      }
    }
  ]
};
