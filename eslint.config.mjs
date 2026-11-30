import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  {ignores:[".next/**",".next-*/**","next-env.d.ts","node_modules/**","out/**","build/**"]},
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {files:["**/*.cjs"],rules:{"@typescript-eslint/no-require-imports":"off","@next/next/no-assign-module-variable":"off"}},
];

export default eslintConfig;
