const { defineConfig } = require('cypress');

// เลือก environment: 'staging' | 'production'
// ตั้งค่าผ่าน: CYPRESS_ENV=production npx cypress open
const env = process.env.CYPRESS_ENV || 'staging';

const baseUrls = {
  staging: 'https://staging.wellness.in.th',   // ← staging URL (เปลี่ยนเป็น staging URL จริงถ้ามี)
  production: 'https://chula.wellness.in.th',   // ← production URL
};

const baseUrl = baseUrls[env] || baseUrls.staging;

console.log(`\n🌍  Running Cypress on: [${env}] ${baseUrl}\n`);

module.exports = defineConfig({
  projectId: 'kubcsx',
  e2e: {
    baseUrl,
    viewportWidth: 1440,
    viewportHeight: 900,
    env: { CYPRESS_ENV: env },
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});
