// ============================================================
// 01_login.cy.js
// ทดสอบการ Login เข้าสู่ระบบ Back Office ของผู้บำบัด/แอดมิน
//
// URL: https://staging.wellness.in.th/backoffice
// Test Cases:
//   1. login สำเร็จและตรวจสอบหน้า Dashboard
// ============================================================

describe('BO 01 - Backoffice Login', () => {
  const BO_URL = `${Cypress.config('baseUrl')}/backoffice`;

  beforeEach(() => {
    cy.visit(BO_URL);
    // เช็คว่าโหลดหน้าเข้าระบบสำเร็จก่อนเริ่มเทสต์
    cy.get('input[type="text"], input[name="username"]', { timeout: 15000 })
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
    return cy.get('button[type="submit"], button').contains(/login|เข้าสู่ระบบ|submit/i);
  }

  // ══════════════════════════════════════════════════════════════
  // Test 1: นำ credentials ที่ให้มากรอกเข้าไป
  // ══════════════════════════════════════════════════════════════
  it('[Success] เข้าสู่ระบบ Backoffice ด้วย Username natchapu สำเร็จ', () => {
    const boUser = 'natchapu';
    const boPass = '12345678';

    getUsernameInput().type(boUser);
    getPasswordInput().type(boPass);
    getSubmitButton().click({ force: true });

    // ตรวจสอบว่าเปลี่ยน URL หรือหน้าจอโหลดสำเร็จ
    cy.url().should('include', '/backoffice', { timeout: 15000 });
    
    // ตรวจสอบ Title หรือ ข้อความในหน้า Dashboard ทั่วไป
    cy.contains(/CUSW Back Office|บริการที่มีนัดหมายล่วงหน้า|Hotline|ประวัติ/i, { timeout: 20000 })
      .should('be.visible');
      
    cy.log('✅ เข้าสู่ระบบ Back Office สำเร็จ');
  });
});
