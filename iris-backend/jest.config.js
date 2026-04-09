module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/config/seed.js'],
  testTimeout: 15000,
  forceExit: true,
}
