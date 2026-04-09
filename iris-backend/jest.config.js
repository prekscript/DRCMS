module.exports = {
  testEnvironment: 'node',
  testPathPattern: ['__tests__/**/*.test.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/config/seed.js'],
  testTimeout: 10000,
}
