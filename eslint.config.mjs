import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Node CommonJS testleri require() kullanır; uygulama TypeScript kuralları değişmez.
  {
    files: ["**/*.test.cjs", "desktop/tests/**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "public/**/*.js",
    "public/**/*.mjs",
    "desktop/electron/**/*.cjs",
    "extensions/**/*.js",
    "extensions/tests/**/*.cjs",
    "scripts/**/*.cjs",
  ]),
]);

export default eslintConfig;
