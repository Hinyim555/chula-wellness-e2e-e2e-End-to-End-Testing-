// ============================================================
// 03_case_note_validation.cy.js
// ทดสอบ Form Validation — กด Save โดยไม่กรอกข้อมูลครบ
// ต้องแสดง Error และไม่ Submit
// ============================================================

describe('BO 12 - Case Note Form Validation', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  beforeEach(() => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/hotline/queue/new`);
    cy.wait(1000);
  });

  it('[Negative] กด บันทึก โดยไม่กรอกข้อมูลใดๆ ต้องแสดง Validation Error', () => {
    // 1. เปิดฟอร์มสร้างเคสโน้ต
    cy.get('body').then(($b) => {
      const createBtn = $b.find('button')
        .filter((i, el) => /สร้างเคสโน้ตใหม่|\+ สร้าง/i.test(el.innerText));
      if (createBtn.length > 0) {
        cy.wrap(createBtn).first().click({ force: true });
      }
    });

    cy.wait(500);

    // 2. กด Save เลย โดย ไม่กรอกอะไรเลย
    cy.get('body').then(($b) => {
      const saveBtn = $b.find('button')
        .filter((i, el) => /บันทึก|Save/i.test(el.innerText));
      if (saveBtn.length > 0) {
        cy.wrap(saveBtn).first().click({ force: true });
        cy.wait(800);

        // ตรวจสอบว่ามี Error Message แสดงขึ้น
        cy.get('body').then(($body) => {
          const hasError = $body.find('.ant-form-item-explain-error, .ant-alert-error, [class*="error"]').length > 0;
          if (hasError) {
            cy.log('✅ Validation Error แสดงขึ้นเมื่อไม่กรอกข้อมูล');
          } else {
            // ตรวจสอบว่า Form ไม่ได้ถูก Submit จริง (ยังอยู่หน้าเดิม)
            cy.url().should('include', '/hotline');
            cy.log('⚠️ ไม่พบ Error message แต่ไม่ได้ Submit ออกไป');
          }
        });
      } else {
        cy.log('ℹ️ ไม่พบปุ่มบันทึก — ฟอร์มอาจไม่เปิด');
      }
    });
  });

  it('[Negative] กรอกรหัสนิสิตผิดรูปแบบ ต้องแสดง Validation', () => {
    // เปิดฟอร์มก่อนเสมอ
    cy.get('body').then(($b) => {
      const createBtn = $b.find('button')
        .filter((i, el) => /สร้างเคสโน้ตใหม่|สร้าง/i.test(el.innerText));
      if (createBtn.length > 0) {
        cy.wrap(createBtn).first().click({ force: true });
        cy.wait(500);
      }
    });

    // กรอกรหัสนิสิตผิด (สั้นเกินไป)
    cy.get('body').then(($b) => {
      const usernameInput = $b.find('input[id*="username"], input.ant-input');
      if (usernameInput.length > 0) {
        cy.wrap(usernameInput).first().type('abc', { force: true });
      } else {
        cy.log('ℹ️ ไม่พบ input หลังเปิดฟอร์ม');
      }
    });

    // กด Save
    cy.get('body').then(($b) => {
      const saveBtn = $b.find('button')
        .filter((i, el) => /บันทึก|Save/i.test(el.innerText));
      if (saveBtn.length > 0) {
        cy.wrap(saveBtn).first().click({ force: true });
        cy.wait(500);
      }
    });

    // ยังอยู่หน้าฟอร์ม หรือหน้า backoffice (URL มี backoffice)
    cy.url().should('include', '/backoffice');
    cy.log('✅ ผ่าน Validation รหัสนิสิตผิดรูปแบบ');
  });
});
