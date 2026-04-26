// ============================================================
// 02_schedule.cy.js
// ทดสอบเมนู "บริการที่มีนัดหมายล่วงหน้า" -> "ตารางเวลา"
// ============================================================

describe('BO 03 - Schedule Management', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  beforeEach(() => {
    cy.loginBackoffice(boUser, boPass);
  });

  it('สามารถเปิดหน้าตารางเวลา และทดสอบปุ่มเปิดปฏิทินแบบรายครั้ง/ประจำ', () => {
    // 1. กดเมนูหลัก
    cy.contains(/บริการที่มีนัดหมายล่วงหน้า/i, { timeout: 15000 })
      .should('be.visible')
      .click({ force: true });

    cy.wait(500);

    // 2. กดเมนูย่อย: ตารางเวลา
    cy.contains(/ตารางเวลา/i, { timeout: 10000 })
      .should('be.visible')
      .click({ force: true });

    // 3. ทดลองเปิดการตั้งปฏิทินรายครั้ง แบบไม่เซฟ
    cy.get('body').then(($b) => {
       const onceBtn = $b.find('button').filter((i, el) => /รายครั้ง/i.test(el.innerText));
       if (onceBtn.length > 0) {
           cy.wrap(onceBtn).first().click({ force: true });
           cy.get('.ant-modal-close').first().click({ force: true });
       }
    });

    // 4. ทดลองเปิดการตั้งปฏิทินแบบประจำ
    cy.get('body').then(($b) => {
       const repeatBtn = $b.find('button').filter((i, el) => /ประจำ/i.test(el.innerText));
       if (repeatBtn.length > 0) {
           cy.wrap(repeatBtn).first().click({ force: true });
           cy.get('.ant-modal-close').first().click({ force: true });
       }
    });

    cy.log('✅ ผ่านโครงสร้างหน้าตารางเวลา');
  });
});
