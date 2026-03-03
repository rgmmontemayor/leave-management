const { defineConfig } = require("eslint/config");
const security = require("eslint-plugin-security");
const globals = require("globals");

module.exports = defineConfig([
  {
    ignores: [
      "node_modules/",
      ".next/",
      "eslint.config.cjs"
    ],
  },
  {
    files: ["**/*.{ts,tsx,js,jsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: { ...globals.node },
    },
    plugins: { security },
    rules: {
      "security/detect-eval-with-expression": "error",
      "security/detect-child-process": "error",
      "security/detect-unsafe-regex": "error",
      "security/detect-object-injection": "warn",

      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "prefer-const": "error",
      "no-var": "error",
    },
  },
]);