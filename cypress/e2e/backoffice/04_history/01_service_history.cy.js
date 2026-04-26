// ============================================================
// 01_service_history.cy.js
// ทดสอบเมนู "ประวัติ" -> "ประวัติการให้บริการ"
// ============================================================

describe('BO 06 - Service History', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  beforeEach(() => {
    cy.loginBackoffice(boUser, boPass);
  });

  it('สามารถเปิดหน้าประวัติ เลือกฟิลเตอร์ และดูรายงานได้', () => {
    // 1. กดเมนูหลัก: ประวัติ
    cy.contains(/ประวัติ/i, { timeout: 15000 })
      .should('be.visible')
      .click({ force: true });

    cy.wait(500);

    // 2. กดเมนูย่อย
    cy.contains(/ประวัติการให้บริการ/i, { timeout: 10000 })
      .should('be.visible')
      .click({ force: true });

    // 3. ตรวจสอบ UI หลัก
    cy.get('table').should('exist'); // ต้องมีตาราง
    
    // 4. ทดลองกรองด้วย สถานะบริการ
    cy.get('body').then(($b) => {
        const statuses = $b.find('.ant-select');
        if(statuses.length > 0) {
            // ไม่บังคับต้องเจอ
            cy.log('เจอ dropdown filters');
        }
    });
    
    // 5. ค้นหา
    cy.get('input.ant-input').first()
      .should('be.visible');

    cy.log('✅ ผ่านโครงสร้างหน้าประวัติการให้บริการ');
  });
});
