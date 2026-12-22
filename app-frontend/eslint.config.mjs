import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypeScript,
  {
    rules: {
      // Incremental cleanup: TS build gate is strict; demote legacy `any` to warn (Phase 4).
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
];

export default eslintConfig;
