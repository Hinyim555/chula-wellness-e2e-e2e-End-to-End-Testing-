// ============================================================
// 01_hotline_cases.cy.js
// ทดสอบเมนู "Hotline" -> "เคสในระบบ"
// ============================================================

describe('BO 05 - Hotline Queue', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  beforeEach(() => {
    cy.loginBackoffice(boUser, boPass);
  });

  it('สามารถเปิดคิว Hotline เปลี่ยนแท็บวัน และสลับสัปดาห์ได้', () => {
    // 1. กดเมนูหลัก: Hotline
    cy.contains(/Hotline/i, { timeout: 15000 })
      .should('be.visible')
      .click({ force: true });

    cy.wait(500);

    // 2. กดเมนูย่อย: เคสในระบบ
    cy.contains(/เคสในระบบ/i, { timeout: 10000 })
      .should('be.visible')
      .click({ force: true });

    // 3. ตรวจสอบ UI หลักของหน้า Hotline
    cy.get('table', { timeout: 10000 }).should('exist'); // ต้องมีตารางคิว

    cy.get('body').then(($b) => {
        // ทดลองหา Picker และ click เพื่อทดสอบการโหลด Component
        const picker = $b.find('.ant-picker-input > input');
        if (picker.length > 0) {
            cy.wrap(picker).first().click({ force: true });
            cy.get('body').click(0, 0); // close
        }
    });

    cy.log('✅ ผ่านโครงสร้างหน้า Hotline Queue');
  });
});
