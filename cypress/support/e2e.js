// ***********************************************************
// This example support/e2e.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands'

Cypress.on('uncaught:exception', (err, runnable) => {
  // Ignore ResizeObserver loop limit exceeded error from Ant Design
  if (err.message.includes('ResizeObserver loop completed with undelivered notifications') ||
      err.message.includes('ResizeObserver loop limit exceeded')) {
    return false;
  }
  // Return true by default to allow other errors to fail the test
  return true;
});


//npm run cy:record