// ============================================================
// 02_appointment_form/05_form_persistence.cy.js
// ทดสอบความคงอยู่ของข้อมูล (Data Persistence):
// กรอกหน้าแรก -> ไปหน้าสอง -> ย้อนกลับมาหน้าแรก -> ข้อมูลต้องยังอยู่
// ============================================================

describe('02 - Appointment Form: Data Persistence', () => {
  beforeEach(() => {
    cy.loginAndNavigate();
  });

  it('กรอกทุกฟิลด์ในหน้าแรก (ส่วนตัว, ที่อยู่, ฉุกเฉิน) แล้วไปหน้า 2 และย้อนกลับมา ข้อมูลต้องยังอยู่', () => {
    const data = {
      personal: {
        nickname: 'ทดสอบ',
        phone: '0812345678',
        gender: 'ชาย',
        education: 'นิสิตระดับปริญญาตรี',
        idType: 'เลขประจำตัวประชาชน',
        idNumber: '1104300723335',
        nationality: 'ไทย',
      },
      address: {
        street: '123 ถนนพญาไท',
        zipcode: '10330',
        residenceType: 'หอพักนอก',
        liveWith: 'คนเดียว'
      },
      emergency: {
        parentName: 'สมโภชน์ ผู้ปกครอง',
        parentRelation: 'บิดา',
        parentPhone: '0898765432',
        emergencyName: 'สมศรี ติดต่อด่วน',
        emergencyRelation: 'มารดา',
        emergencyPhone: '0891234567',
      }
    };
    cy.fillAppointmentFormPage1(data);

    // ── ไปหน้า 2 ─────────────────────────────────────────────
    cy.scrollTo('bottom');
    cy.contains('button', /ถัดไป/i).click({ force: true });

    // ยืนยันว่าถึงหน้า 2 (Reason for visit)
    cy.contains('label', /ปัญหา.*เรื่องราว.*ที่มาพบ/i, { timeout: 15000 }).should('be.visible');

    // ── ย้อนกลับไปหน้า 1 ─────────────────────────────────────
    cy.contains('button', /ย้อนกลับ/i).click({ force: true });
    cy.contains('label', 'ชื่อเล่น', { timeout: 15000 }).should('be.visible');

    // ── ตรวจสอบความถูกต้องของข้อมูล (Persistence) ──────────
    // ชื่อเล่น
    cy.contains('label', 'ชื่อเล่น').closest('.ant-form-item').find('input').should('have.value', data.personal.nickname);
    // เบอร์
    cy.contains('label', 'เบอร์ติดต่อ').closest('.ant-form-item').find('input')
      .invoke('val').then(val => {
        expect(val.replace(/-/g, '')).to.equal(data.personal.phone);
      });
    // ที่อยู่
    cy.contains('label', /ที่อยู่ปัจจุบัน/).closest('.ant-form-item').find('textarea, input').first().should('have.value', data.address.street);
    // รหัสไปรษณีย์
    cy.contains('label', /รหัสไปรษณีย์/).closest('.ant-form-item').find('input').should('have.value', data.address.zipcode);
    // ผู้ปกครอง
    cy.contains('label', /ชื่อ.*ผู้ปกครอง|ผู้ปกครอง.*ชื่อ|ผู้ปกครอง/i)
      .filter(':contains("ชื่อ"), :contains("ชิ่อ")')
      .closest('.ant-form-item').find('input').should('have.value', data.emergency.parentName);
    // เบอร์ผู้ปกครอง
    cy.contains('label', /หมายเลขโทรศัพท์.*ผู้ปกครอง|เบอร์.*ผู้ปกครอง|ผู้ปกครอง.*เบอร์|ผู้ปกครอง.*โทรศัพท์/i)
      .closest('.ant-form-item').find('input')
      .invoke('val').then(val => {
        expect(val.replace(/-/g, '')).to.equal(data.emergency.parentPhone);
      });

  });
});


function getFormItem(labelRegex, alias, filterSelector = null) {
  let chain = cy.contains('label', labelRegex, { timeout: 15000 });
  if (filterSelector) chain = chain.filter(filterSelector);
  chain.first().closest('.ant-form-item').as(alias);
}
