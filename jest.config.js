/** @type {import('jest').Config} */
const config = {
  testEnvironment: "node",
  testPathIgnorePatterns: ["node_modules", ".next"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  testMatch: ["**/__tests__/**/*.test.ts", "**/__tests__/**/*.test.tsx"],
  transform: {
    "^.+\\.(ts|tsx)$": "ts-jest",
  },
};

module.exports = config;
