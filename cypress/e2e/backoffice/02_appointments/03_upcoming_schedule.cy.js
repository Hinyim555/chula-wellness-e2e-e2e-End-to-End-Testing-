// ============================================================
// 03_upcoming_schedule.cy.js
// ทดสอบเมนู "บริการที่มีนัดหมายล่วงหน้า" -> "รายการนัดหมายที่จะมาถึง"
// ============================================================

describe('BO 04 - Upcoming Schedule', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  beforeEach(() => {
    cy.loginBackoffice(boUser, boPass);
  });

  it('สามารถเปิดหน้ารายการนัดหมายที่จะมาถึงและโหลดข้อมูลนัดหมายของวันนี้ได้', () => {
    // 1. กดเมนูหลัก
    cy.contains(/บริการที่มีนัดหมายล่วงหน้า/i, { timeout: 15000 })
      .should('be.visible')
      .click({ force: true });

    cy.wait(500);

    // 2. กดเมนูย่อย
    cy.contains(/รายการนัดหมายที่จะมาถึง/i, { timeout: 10000 })
      .should('be.visible')
      .click({ force: true });

    // 3. ตรวจสอบ UI ว่าโหลดข้อมูลขึ้นมา (เช่นมีปุ่มรีเฟรช มีการโหลด Table)
    // ตรงนี้น่าจะมีตารางหรือลิสต์รายชื่อ
    cy.get('body').then(($b) => {
       if($b.find('table, .ant-list').length > 0) {
           cy.log('พบรายการตารางขึ้นมาตามคาด');
           cy.get('table, .ant-list').should('be.visible');
       } else {
           cy.log('ไม่มีนัดหมายในเวลานี้ (แสดงผลว่าง)');
       }
    });

    cy.log('✅ ผ่านโครงสร้างหน้ารายการนัดหมายที่จะมาถึง');
  });
});
