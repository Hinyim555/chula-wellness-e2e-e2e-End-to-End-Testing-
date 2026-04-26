// ============================================================
// 02_appointment_form/03_address_info.cy.js
// ทดสอบข้อมูลที่อยู่: ที่อยู่ปัจจุบัน, รหัสไปรษณีย์, จังหวัด,
//                      สถานที่พักอาศัย, อาศัยอยู่กับ
// ============================================================

describe('02 - Appointment Form: Address & Residence Info', () => {
  beforeEach(() => {
    cy.loginAndNavigate();
    // กรอก personal info ส่วนขั้นต่ำเพื่อข้ามไปถึงฟิลด์ที่อยู่ได้
    cy.testTextInput('ชื่อเล่น', /กรุณากรอก\s*ชื่อเล่น/, 'ภู');
    cy.testPhoneInput('เบอร์ติดต่อ', /กรุณากรอก/);
    cy.testDateDropdowns(/วัน.*เกิด|วัน.*เดือน.*ปี/i);
    cy.testRadioField('เพศ', null, ['อื่น ๆ']);
    cy.testRadioField('ระดับการศึกษา', null, ['นิสิตระดับปริญญาตรี']);
    cy.scrollTo('bottom');
    cy.contains('button', /ถัดไป/i).click({ force: true });
    cy.testDropdownField('หลักสูตร', /กรุณากรอก\s*หลักสูตร/);
  });

  it('ที่อยู่ปัจจุบัน — required, แสดง error หากว่าง, error หายหากกรอก', () => {
    cy.testTextInput(/ที่อยู่ปัจจุบัน/, /กรุณากรอก\s*ที่อยู่ปัจจุบัน/, '123 ถนนพญาไท');
  });

  it('รหัสไปรษณีย์ — required, ต้องเป็นตัวเลข, ต้องครบ', () => {
    cy.contains('label', /รหัสไปรษณีย์/, { timeout: 15000 })
      .closest('.ant-form-item').as('zipcodeField');

    // กรณีว่าง
    cy.get('@zipcodeField').find('input').click().clear().type('a', { force: true }).clear().blur();
    cy.get('@zipcodeField').find('.ant-form-item-explain-error')
      .should('be.visible').contains(/กรุณากรอก\s*รหัสไปรษณีย์/);

    // กรณีกรอกตัวอักษร
    cy.get('@zipcodeField').find('input').type('abcd').blur();
    cy.get('@zipcodeField').find('.ant-form-item-explain-error')
      .should('be.visible').contains(/ตัวเลข/);

    // กรณีถูกต้อง
    cy.get('@zipcodeField').find('input').clear().type('10330').should('have.value', '10330');
    cy.get('@zipcodeField').find('.ant-form-item-explain-error').should('not.exist');
  });

  it('จังหวัด — เลือก dropdown ได้', () => {
    cy.testDropdownField(/จังหวัด/);
  });

  it('สถานที่พักอาศัย — required, แสดง error หลัง submit, เลือกแล้ว error หาย', () => {
    cy.scrollTo('bottom');
    cy.contains('button', /ถัดไป|ส่งข้อมูล|ต่อไป/i).click({ force: true });
    cy.testRadioField(/สถานที่พักอาศัย/, /สถานที่พักอาศัย/, [
      /หอพักของจุฬา/i,
      /หอพักนอก/i,
      /บ้าน.*คอนโด/i,
    ]);
  });

  it('อาศัยอยู่กับ — required, แสดง error หลัง submit, เลือกแล้ว error หาย', () => {
    cy.scrollTo('bottom');
    cy.contains('button', /ถัดไป|ส่งข้อมูล|ต่อไป/i).click({ force: true });
    cy.testRadioField(/อาศัยอยู่กับ/, /สถานที่พักอาศัย|อาศัยอยู่กับ/, [
      /คนเดียว/i,
      /เพื่อน/i,
      /ครอบครัว/i,
    ]);
  });
});
