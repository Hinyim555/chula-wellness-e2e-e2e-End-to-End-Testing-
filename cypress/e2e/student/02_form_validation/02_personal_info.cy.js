// ============================================================
// 02_appointment_form/02_personal_info.cy.js
// ทดสอบข้อมูลส่วนตัว: ชื่อเล่น, เบอร์ติดต่อ, วันเกิด, เพศ, การศึกษา, หลักสูตร
// ============================================================

describe('02 - Appointment Form: Personal Info', () => {
  beforeEach(() => {
    cy.loginAndNavigate();
  });

  it('ชื่อเล่น — required, แสดง error หากว่าง, error หายหากกรอก', () => {
    cy.testTextInput('ชื่อเล่น', /กรุณากรอก\s*ชื่อเล่น/, 'ภู');
  });

  it('เบอร์ติดต่อ — required, ต้องครบ 10 หลัก', () => {
    cy.testPhoneInput('เบอร์ติดต่อ', /กรุณากรอก/);
  });

  it('วัน เดือน ปีเกิด — เลือก dropdown ได้และแสดงค่าที่เลือก', () => {
    cy.testDateDropdowns(/วัน.*เกิด|วัน.*เดือน.*ปี/i);
  });

  it('เพศ — คลิก radio ได้ทุกตัวเลือก', () => {
    cy.testRadioField('เพศ', null, ['ชาย', 'หญิง', 'อื่น ๆ']);
  });

  it('ระดับการศึกษา — คลิก radio ได้ทุกตัวเลือก', () => {
    cy.testRadioField('ระดับการศึกษา', null, [
      'นิสิตระดับปริญญาตรี',
      'นิสิตระดับปริญญาโท',
      'นิสิตระดับปริญญาเอก',
    ]);
  });

  it('หลักสูตร — required, แสดง error หลัง submit, เลือกแล้ว error หาย', () => {
    // scroll ลงก่อนเพื่อให้ปุ่ม "ถัดไป" อยู่ใน DOM แบบ visible แล้วค่อย click
    cy.scrollTo('bottom');
    // เพิ่ม timeout เป็น 10 วินาที เพื่อให้แน่ใจว่าหน้าเว็บโหลดเสร็จ
    cy.contains('button', 'ถัดไป', { timeout: 10000 })
      .should('be.visible')
      .click({ force: true });
    cy.testDropdownField('หลักสูตร', /กรุณากรอก\s*หลักสูตร/);
  });
});
