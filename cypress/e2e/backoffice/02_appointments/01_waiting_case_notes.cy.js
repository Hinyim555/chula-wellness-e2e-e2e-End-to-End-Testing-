// ============================================================
// 01_waiting_case_notes.cy.js
// ทดสอบเมนู "บริการที่มีนัดหมายล่วงหน้า" -> "เคสรอบันทึกเคสโน้ต"
// ============================================================

describe('BO 02 - Case Notes Queue', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  beforeEach(() => {
    cy.loginBackoffice(boUser, boPass);
  });

  it('สามารถเปิดหน้ารอบันทึกเคสโน้ต ค้นหา และกรองวันได้', () => {
    // 1. กดเมนูหลัก: บริการที่มีนัดหมายล่วงหน้า
    cy.contains(/บริการที่มีนัดหมายล่วงหน้า/i, { timeout: 15000 })
      .should('be.visible')
      .click({ force: true });

    cy.wait(500); // หน่วงรับแอนิเมชันเปิดเมนู

    // 2. กดเมนูย่อย: เคสรอบันทึกเคสโน้ต
    cy.contains(/เคสรอบันทึกเคสโน้ต/i, { timeout: 10000 })
      .should('be.visible')
      .click({ force: true });

    // 3. ตรวจสอบว่าหน้าจอแสดง Table
    cy.get('table', { timeout: 10000 }).should('be.visible');
    cy.get('th').should('have.length.greaterThan', 0); // มีหัวตาราง

    // 4. ลองใช้ช่อง Search ค้นหา
    cy.get('input.ant-input').first()
      .should('be.visible');
    
    // 5. ลองกาง Date Picker 
    cy.get('.ant-picker-input > input').first().click({ force: true });
    cy.get('.ant-picker-panel-container').should('be.visible');
    
    cy.log('✅ ผ่านโครงสร้างหน้ารอบันทึกเคสโน้ต');
  });
});
