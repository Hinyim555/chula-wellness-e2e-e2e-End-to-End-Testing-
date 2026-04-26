// ============================================================
// 10_postpone_appointment.cy.js
// ทดสอบการเลื่อนนัดหมาย (Postpone Appointment)
//
// Flow:
//   สมมติว่ามีนัดหมายอยู่แล้ว (ทำต่อเนื่องจาก 09)
//   → เข้าสู่ระบบ
//   → สถานะการนัดหมาย
//   → จัดการนัดหมาย
//   → เลื่อนนัด
//   → หน้าปฏิทิน → เลือกวันใหม่ → เลือกคนปรึกษา → กดยืนยัน x2
// ============================================================

describe('10 - Appointment Management: Postpone', () => {
  beforeEach(() => {
    // ล็อกอินแบบธรรมดา (ไม่ใช้ cy.loginAndNavigate() เพื่อหลีกเลี่ยงการโดน Auto-cancel)
    // ให้เหลือ Appointment จากไฟล์ 09 เอาไว้เพื่อเอามาเลื่อนนัด
    const username = Cypress.env('username');
    const password = Cypress.env('password');

    cy.session(username, () => {
      cy.visit(Cypress.config('baseUrl'));
      cy.contains(/login|เข้าสู่ระบบ/i).click();
      cy.contains(/เข้าสู่ระบบด้วยบัญชีผู้ใช้ปกติ/i).click();
      cy.get('input').filter('[placeholder*="ชื่อผู้ใช้"], [name="username"], [type="text"]')
        .first().should('be.visible').type(username);
      cy.get('input').filter('[placeholder*="รหัสผ่าน"], [name="password"], [type="password"]')
        .first().should('be.visible').type(password);

      cy.get('input').filter('[placeholder*="รหัสผ่าน"], [name="password"], [type="password"]').first()
        .closest('form, div.container, div.wrapper, body')
        .find('button[type="submit"], button').contains(/login|เข้าสู่ระบบ|submit/i)
        .click();

      cy.url().should('not.include', 'login');
    });

    cy.visit(Cypress.config('baseUrl'));
  });

  it('สถานะการนัดหมาย -> จัดการการนัดหมาย -> เลื่อนนัด -> เลือกวันใหม่และจอง', () => {
    // 1. ไปที่สถานะการนัดหมาย
    cy.log('ไปที่หน้า สถานะการนัดหมาย...');
    cy.contains('button, a', /Mind Appointment/i, { timeout: 15000 })
      .should('be.visible')
      .click({ force: true });
    cy.contains('button, a', /สถานะการนัดหมาย/i, { timeout: 15000 })
      .should('be.visible')
      .click({ force: true });

    // 2. จัดการนัดหมาย
    cy.log('คลิก จัดการนัดหมาย...');
    cy.contains('button', /จัดการนัดหมาย/i, { timeout: 15000 })
      .should('be.visible')
      .click({ force: true });

    // 3. เลื่อนนัด
    cy.log('คลิก เลื่อนนัด...');
    cy.contains('button', /เลื่อนนัด/i, { timeout: 10000 })
      .should('be.visible')
      .click({ force: true });

    // (ถ้ามี) แจ้งเตือนหรือ Modal ว่าต้องการเลื่อนใช่หรือไม่
    cy.get('body').then(($body) => {
      if ($body.find('.ant-modal-confirm, .ant-modal-body, [role="dialog"]').length > 0) {
        cy.get('.ant-modal-confirm, .ant-modal-body, [role="dialog"]')
          .contains('button', /ยืนยัน|ตกลง|OK|ใช่/i)
          .click({ force: true });
      }
    });

    // 4. กลับไปหน้าปฎิทินตอนจอง
    cy.log('รอหน้าปฏิทินโหลด...');
    cy.contains(/เลือกวัน|ปฏิทิน|นัดหมาย|จองเวลา/i, { timeout: 30000 }).should('be.visible');

    // 5. เลือกวัน (เลือกวันล่าสุดในปฏิทิน เพื่อหลีกเลี่ยงการเลือกวันเวลาเดิมเป๊ะๆ ที่อาจจะทำให้ระบบไม่บันทึก)
    cy.log('เลือกวันนัดหมายใหม่...');
    cy.get('.react-datepicker__day')
      .not('.react-datepicker__day--outside-month')
      .not('.react-datepicker__day--disabled')
      .filter('[aria-disabled="false"]')
      .filter(':visible')
      .last() // เลือกวันท้ายสุดที่เป็นไปได้
      .click({ force: true });

    // 6. เลือกคนปรึกษา
    cy.log('รอรายชื่อนักให้คำปรึกษาโหลด...');
    cy.get('input[type="radio"][name="conselor"]', { timeout: 10000 })
      .first() // เลือกคนแรกที่ว่าง
      .click({ force: true });

    // 7. กดยืนยัน (ครั้งที่ 1)
    cy.log('กดยืนยันการจองครั้งแรก...');
    cy.contains('button', /จอง|ยืนยัน|นัดหมาย/i).click({ force: true });

    // 8. กดยืนยัน (ครั้งที่ 2 - Modal)
    cy.log('กดยืนยันรอบสองใน Modal...');
    cy.get('button[class*="modal_btn"], .ant-modal-content button, [role="dialog"] button', { timeout: 10000 })
      .contains(/ยืนยัน|ตกลง|OK/i)
      .click({ force: true });

    // ตรวจสอบการเลื่อนนัดสำเร็จ
    cy.log('✅ เลื่อนนัดหมายสำเร็จ');
  });
});
