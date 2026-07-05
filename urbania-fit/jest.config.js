module.exports = {
  preset: 'jest-expo',
  // Solo *.test.ts(x): el preset por defecto matchea cualquier archivo dentro
  // de __tests__/, lo que hace fallar helpers compartidos como fixtures.ts
  // ("must contain at least one test").
  testMatch: ['**/*.test.[jt]s?(x)'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@app/(.*)$': '<rootDir>/app/$1',
  },
  testPathIgnorePatterns: ['/node_modules/', '/.expo/'],
};
