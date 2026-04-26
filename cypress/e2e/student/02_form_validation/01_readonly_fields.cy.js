// ============================================================
// 02_appointment_form/01_readonly_fields.cy.js
// ตรวจสอบข้อมูลที่ระบบ auto-fill มาให้ (read-only fields)
// ============================================================

describe('02 - Appointment Form: Read-only Fields', () => {
  beforeEach(() => {
    cy.loginAndNavigate();
  });

  it('ข้อมูล input ที่ระบบ fill ให้อัตโนมัติ ต้อง disabled และมีค่า', () => {
    const checkDisabledInput = (labelText) => {
      cy.contains('label', labelText, { timeout: 15000 })
        .closest('.ant-form-item')
        .find('input')
        .should('be.visible')
        .and('be.disabled')
        .and('not.have.value', '');
    };

    checkDisabledInput('ชื่อจริง');
    checkDisabledInput('นามสกุล');
    checkDisabledInput('หมายเลขบัตรประชาชน');
    checkDisabledInput('อีเมล');
  });

  it('ข้อมูล dropdown ที่ระบบ fill ให้อัตโนมัติ ต้องมีค่าถูกเลือกอยู่', () => {
    const checkAutoFilledSelect = (labelText) => {
      cy.contains('label', labelText, { timeout: 15000 })
        .closest('.ant-form-item')
        .find('.ant-select-selection-item')
        .should('be.visible')
        .invoke('text')
        .should('not.be.empty');
    };

    checkAutoFilledSelect('สัญชาติ');
    checkAutoFilledSelect('คณะ');
  });

  it('Radio ประเภทบัตร ต้อง disabled และมีอันที่ checked อยู่แล้ว', () => {
    cy.contains('label', 'หมายเลขประจำตัวประชาชน / หนังสือเดินทาง', { timeout: 15000 })
      .closest('.ant-form-item')
      .within(() => {
        cy.get('input[type="radio"]:checked').should('exist');
        cy.get('input[type="radio"]').should('be.disabled');
      });
  });
});
