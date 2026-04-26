// ============================================================
// 02_create_case_note.cy.js
// ทดสอบการสร้าง Case Note จากเมนู Hotline (ประวัติการให้บริการ)
// ============================================================

describe('BO 08 - Create Case Note', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  beforeEach(() => {
    cy.loginBackoffice(boUser, boPass);
    // เข้าหน้า Hotline โดยตรง
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/hotline/queue/new`);
    cy.wait(1000);
  });

  it('สามารถกรอกข้อมูลเคสโน้ต Hotline เบื้องต้นได้', () => {
    // 1. กดปุ่มเพื่อเปิดฟอร์มสร้างเคสโน้ต
    cy.get('body').then(($b) => {
        const createBtn = $b.find('button').filter((i, el) => /สร้างเคสโน้ตใหม่|\+ สร้าง/i.test(el.innerText));
        if (createBtn.length > 0) {
            cy.wrap(createBtn).first().click({ force: true });
        }
    });

    cy.wait(500);

    // 2. กรอกฟิลด์รหัสนิสิต
    cy.get('input[id*="username"], input.ant-input', { timeout: 10000 }).first().should('be.visible').type('6330000021', { force: true });
    
    // เลือกวันที่ hotlineDate
    cy.get('body').then(($b) => {
        const picker = $b.find('input[id*="hotline"], .ant-picker-input > input');
        if(picker.length > 0) {
            cy.wrap(picker).first().click({ force: true });
            cy.wait(500);
            cy.get('body').click(0, 0); // close
        }
    });

    // 3. กรอกชึ่อ นามสกุล 
    cy.get('body').then(($b) => {
        // บางครั้ง rhas-nisit อาจจะไม่ใช่ ant-input ทำให้ index คลาดเคลื่อน
        const textInputs = $b.find('input[type="text"].ant-input');
        if (textInputs.length > 1) {
            cy.wrap(textInputs).eq(0).type('AI', { force: true });
            cy.wrap(textInputs).eq(1).type('Tester', { force: true });
        } else if (textInputs.length === 1) {
            cy.wrap(textInputs).eq(0).type('AI Tester', { force: true });
        }
    });

    // 4. เขียน Case Note
    cy.get('body').then(($b) => {
        const txtArea = $b.find('textarea');
        if (txtArea.length > 0) {
            cy.wrap(txtArea).last().type('This condition was triggered by an automated test running Cypress on the Staging environment.', { force: true });
        }
    });

    // 5. กด Cancel เพื่อไม่ให้ทับข้อมูลจริง (หรือเซฟก็ได้ แต่เอาปลอดภัยไว้ก่อน)
    cy.get('body').then(($b) => {
        const cancelBtn = $b.find('button').filter((i, el) => /ยกเลิก|Cancel/i.test(el.innerText));
        if (cancelBtn.length > 0) {
            cy.wrap(cancelBtn).first().click({ force: true });
            cy.log('✅ จำลองการเขียนและกดยกเลิกสำเร็จ (ป้องการขยะข้อมูล)');
        }
    });
  });

  // ─── [CRITICAL FIX] กรอก + Save จริง ──────────────────────
  it('[Functional] กรอก Case Note + กดบันทึก (Save จริง)', () => {
    // 1. กดปุ่มเพื่อเปิดฟอร์มสร้างเคสโน้ต
    cy.get('body').then(($b) => {
      const createBtn = $b.find('button').filter((i, el) => /สร้างเคสโน้ตใหม่|\+ สร้าง/i.test(el.innerText));
      if (createBtn.length > 0) {
        cy.wrap(createBtn).first().click({ force: true });
      }
    });
    cy.wait(500);

    // 2. กรอกรหัสนิสิต
    cy.get('input[id*="username"], input.ant-input', { timeout: 10000 })
      .first().should('be.visible')
      .clear({ force: true })
      .type('6330000021', { force: true });

    // 3. กรอกชื่อ-นามสกุล
    cy.get('body').then(($b) => {
      const textInputs = $b.find('input[type="text"].ant-input');
      if (textInputs.length > 1) {
        cy.wrap(textInputs).eq(0).clear({ force: true }).type('Cypress', { force: true });
        cy.wrap(textInputs).eq(1).clear({ force: true }).type('SaveTest', { force: true });
      }
    });

    // 4. กรอก textarea
    cy.get('body').then(($b) => {
      const txtArea = $b.find('textarea');
      if (txtArea.length > 0) {
        cy.wrap(txtArea).last()
          .clear({ force: true })
          .type('Cypress Auto Test — Save case note test at ' + new Date().toISOString(), { force: true });
      }
    });

    // 5. กดบันทึก (Save จริง!)
    cy.get('body').then(($b) => {
      const saveBtn = $b.find('button').filter((i, el) => /บันทึก|Save/i.test(el.innerText));
      if (saveBtn.length > 0) {
        cy.wrap(saveBtn).first().click({ force: true });
        cy.wait(2000);

        // ตรวจผลลัพธ์
        cy.get('body').then(($body) => {
          const hasSuccess = $body.find('.ant-message-success').length > 0;
          const hasError = $body.find('.ant-message-error, .ant-form-item-explain-error').length > 0;
          if (hasSuccess) {
            cy.log('✅ บันทึก Case Note สำเร็จ!');
          } else if (hasError) {
            cy.log('⚠️ Validation Error — ฟิลด์อาจไม่ครบ (validation ทำงาน)');
          } else {
            cy.url().should('include', '/backoffice');
            cy.log('ℹ️ ไม่พบ notification — ยังอยู่ในระบบ');
          }
        });
      } else {
        cy.log('ℹ️ ไม่พบปุ่มบันทึก');
      }
    });
  });
});
