// ============================================================
// 01_login.cy.js
// ทดสอบการ Login เข้าระบบ
//
// Test Cases:
//   1. blank username + blank password → แสดง error text
//   2. username ถูก / password ผิด    → แสดง error text
//   3. login สำเร็จด้วย credentials ถูกต้อง
// ============================================================

describe('01 - Login', () => {
  const BASE_URL = Cypress.config('baseUrl');

  beforeEach(() => {
    // ไปหน้า login โดยตรง ไม่ใช้ loginAndNavigate เพราะ test นี้ต้องทดสอบ login form เอง
    cy.visit(BASE_URL);
    cy.contains(/login|เข้าสู่ระบบ/i, { timeout: 15000 }).click();
    cy.contains(/เข้าสู่ระบบด้วยบัญชีผู้ใช้ปกติ/i).click();
    // รอให้ form โหลด
    cy.get('input', { timeout: 10000 })
      .filter('[placeholder*="ชื่อผู้ใช้"], [name="username"], [type="text"]')
      .first()
      .should('be.visible');
  });

  // ─── Helper: หา username / password input ────────────────────────────────
  function getUsernameInput() {
    return cy.get('input').filter('[placeholder*="ชื่อผู้ใช้"], [name="username"], [type="text"]').first();
  }
  function getPasswordInput() {
    return cy.get('input').filter('[placeholder*="รหัสผ่าน"], [name="password"], [type="password"]').first();
  }
  function getSubmitButton() {
    // มีสองปุ่ม "เข้าสู่ระบบ" — ใช้ปุ่มข้างล่าง (last)
    return cy.get('button[type="submit"], button').filter(':contains("เข้าสู่ระบบ"), :contains("login"), :contains("Login"), :contains("submit")').last();
  }

  // ══════════════════════════════════════════════════════════════
  // Test 1: ปล่อยว่างทั้ง 2 ช่อง → ต้องแสดง error
  // ══════════════════════════════════════════════════════════════
  it('[Blank] ปล่อยว่างทั้งสองช่อง → แสดง error text', () => {
    // ไม่กรอกอะไร กด Submit ทันที
    getSubmitButton().click({ force: true });

    // ต้องมี error message อย่างน้อย 1 ข้อความ
    cy.get('body').then(($body) => {
      const hasAntError = $body.find('.ant-form-item-explain-error').length > 0;
      const hasHTMLError = $body.find(':invalid').length > 0;
      const hasTextError = /กรุณา|โปรดกรอก|required|cannot be blank|ต้องกรอก/i.test($body.text());

      expect(hasAntError || hasHTMLError || hasTextError,
        'ต้องแสดง error เมื่อ submit ช่องว่าง').to.be.true;
    });

    cy.log('✅ แสดง error เมื่อ submit ช่องว่าง');
  });

  // ══════════════════════════════════════════════════════════════
  // Test 2: blank username เท่านั้น → ต้องแสดง error ที่ช่อง username
  // ══════════════════════════════════════════════════════════════
  it('[Blank Username] ไม่กรอก username → แสดง error', () => {
    getPasswordInput().type('SomePassword123');
    getSubmitButton().click({ force: true });

    cy.get('body').then(($body) => {
      const hasError = /กรุณา|โปรดกรอก|required|cannot be blank|ต้องกรอก/i.test($body.text())
        || $body.find('.ant-form-item-explain-error').length > 0;
      expect(hasError, 'ต้องแสดง error เมื่อ username ว่าง').to.be.true;
    });

    cy.log('✅ แสดง error เมื่อ username ว่าง');
  });

  // ══════════════════════════════════════════════════════════════
  // Test 3: blank password เท่านั้น → ต้องแสดง error ที่ช่อง password
  // ══════════════════════════════════════════════════════════════
  it('[Blank Password] ไม่กรอก password → แสดง error', () => {
    getUsernameInput().type(Cypress.env('username'));
    getSubmitButton().click({ force: true });

    cy.get('body').then(($body) => {
      const hasError = /กรุณา|โปรดกรอก|required|cannot be blank|ต้องกรอก/i.test($body.text())
        || $body.find('.ant-form-item-explain-error').length > 0;
      expect(hasError, 'ต้องแสดง error เมื่อ password ว่าง').to.be.true;
    });

    cy.log('✅ แสดง error เมื่อ password ว่าง');
  });

  // ══════════════════════════════════════════════════════════════
  // Test 4: credentials ผิด → ต้องแสดง error (ไม่ redirect)
  // ══════════════════════════════════════════════════════════════
  it('[Wrong Credentials] username/password ผิด → แสดง error ไม่ redirect', () => {
    getUsernameInput().type('wronguser_test');
    getPasswordInput().type('wrongpassword_test');
    getSubmitButton().click({ force: true });

    // URL ต้องยังอยู่ที่หน้า login
    cy.url().should('include', 'login');

    // ต้องมี error message
    cy.get('body').then(($body) => {
      const hasError = /ไม่ถูกต้อง|incorrect|invalid|error|ผิดพลาด|ไม่พบ/i.test($body.text())
        || $body.find('.ant-form-item-explain-error').length > 0
        || $body.find('[class*="error"], [class*="alert"]').length > 0;
      expect(hasError, 'ต้องแสดง error เมื่อ credentials ผิด').to.be.true;
    });

    cy.log('✅ แสดง error เมื่อ credentials ผิด');
  });

  // ══════════════════════════════════════════════════════════════
  // Test 5: username ผิด / password ถูก → ต้องแสดง error
  // ══════════════════════════════════════════════════════════════
  it('[Wrong Username] username ผิด + password ถูก → แสดง error ไม่ redirect', () => {
    getUsernameInput().type('wronguser_test_only');
    getPasswordInput().type(Cypress.env('password'));
    getSubmitButton().click({ force: true });

    cy.url().should('include', 'login');

    cy.get('body').then(($body) => {
      const hasError = /ไม่ถูกต้อง|incorrect|invalid|error|ผิดพลาด|ไม่พบ/i.test($body.text())
        || $body.find('.ant-form-item-explain-error').length > 0
        || $body.find('[class*="error"], [class*="alert"]').length > 0;
      expect(hasError, 'ต้องแสดง error เมื่อ username ผิด').to.be.true;
    });

    cy.log('✅ แสดง error เมื่อ username ผิด (password ถูก)');
  });

  // ══════════════════════════════════════════════════════════════
  // Test 6: username ถูก / password ผิด → ต้องแสดง error
  // ══════════════════════════════════════════════════════════════
  it('[Wrong Password] username ถูก + password ผิด → แสดง error ไม่ redirect', () => {
    getUsernameInput().type(Cypress.env('username'));
    getPasswordInput().type('wrongpassword_test_only');
    getSubmitButton().click({ force: true });

    cy.url().should('include', 'login');

    cy.get('body').then(($body) => {
      const hasError = /ไม่ถูกต้อง|incorrect|invalid|error|ผิดพลาด|ไม่พบ/i.test($body.text())
        || $body.find('.ant-form-item-explain-error').length > 0
        || $body.find('[class*="error"], [class*="alert"]').length > 0;
      expect(hasError, 'ต้องแสดง error เมื่อ password ผิด').to.be.true;
    });

    cy.log('✅ แสดง error เมื่อ password ผิด (username ถูก)');
  });

  // ══════════════════════════════════════════════════════════════
  // Test 7: login สำเร็จด้วย credentials ถูกต้อง
  // ══════════════════════════════════════════════════════════════
  it('[Success] login สำเร็จ → redirect ออกจากหน้า login', () => {
    getUsernameInput().type(Cypress.env('username'));
    getPasswordInput().type(Cypress.env('password'));
    getSubmitButton().click({ force: true });

    cy.url().should('not.include', 'login', { timeout: 15000 });
    cy.log('✅ Login สำเร็จ');
  });

});
