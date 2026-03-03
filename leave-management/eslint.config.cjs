const { defineConfig } = require("eslint/config");
const security = require("eslint-plugin-security");
const globals = require("globals");
const tsParser = require("@typescript-eslint/parser");
const tsPlugin = require("@typescript-eslint/eslint-plugin");

module.exports = defineConfig([
  {
    ignores: ["node_modules/", "cdk.out/"],
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        sourceType: "module",
        ecmaVersion: 2022,
      },
      globals: { ...globals.node },
    },
    plugins: {
      security,
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      "security/detect-eval-with-expression": "error",
      "security/detect-child-process": "error",
      "security/detect-unsafe-regex": "error",

      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "error",

      "prefer-const": "error",
      "no-var": "error",
    },
  },
]);