import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "packages/**",
  ]),
  // Backend: not a Next.js app. Disable Next-specific rules and relax a few TS rules
  // until the server codebase is fully typed (many existing `any` usages).
  {
    files: ["server/src/**/*.{ts,tsx,js,mjs,cjs}"],
    rules: {
      "@next/next/no-html-link-for-pages": "off",
      "@next/next/no-assign-module-variable": "off",
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  {
    files: ["src/**/*.{ts,tsx,js,mjs,cjs}"],
    rules: {
      // This rule is overly strict for forms that intentionally mirror props into local state
      // (e.g., debounced editor panels).
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);

export default eslintConfig;
