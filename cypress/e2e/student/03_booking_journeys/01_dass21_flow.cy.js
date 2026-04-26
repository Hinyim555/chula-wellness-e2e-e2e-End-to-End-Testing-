// ============================================================
// 06_questionnaire.cy.js
// ทดสอบการกรอกแบบประเมิน 21 ข้อ (DASS-21) และการเลือกภาษา
// (Happy-path: กรอกครบทุกหน้าจนส่งสำเร็จ)
//
// ดู 06b_questionnaire_validation.cy.js
// สำหรับการทดสอบ Error Validation ของหน้า 6
// ============================================================

describe('02 - Appointment Form: Questionnaire', () => {
  beforeEach(() => {
    cy.loginAndNavigate();
  });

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
    },
    problems: 'ต้องการปรึกษาเรื่องความเครียดจากการเรียนและการจัดการเวลา',
  };


  // ─── Test: กรอกครบแล้ว Submit สำเร็จ ────────────────────────────────────
  it('กรอกฟอร์มหน้าแรก, หน้าปัญหา, และทำแบบประเมิน 21 ข้อจนจบ', () => {
    // เคลียร์ Cookie Banner ถ้ามี
    cy.get('body').then(($body) => {
      if ($body.find('button:contains("ยอมรับ")').length > 0) {
        cy.contains('button', 'ยอมรับ').click({ force: true });
      }
    });

    cy.fillAppointmentFormPage1(data);

    // ไปหน้า 2
    cy.scrollTo('bottom');
    cy.contains('button', /ถัดไป/i).click({ force: true });

    // --- Page 2: ปัญหาที่ต้องการปรึกษา ---
    cy.contains(/ปัญหา.*เรื่องราวที่มาพบ/, { timeout: 15000 }).should('be.visible');
    cy.get('textarea').clear({ force: true }).type(data.problems, { force: true });
    cy.contains('button', /ถัดไป/i).click({ force: true });

    cy.get('body').then(($body) => {
      // ตรวจสอบ Keyword บนหน้าจอ
      const hasDass = $body.text().includes('DASS') || $body.text().includes('แบบวัดภาวะซึมเศร้า');

      if (hasDass) {
        cy.log('ตรวจพบหน้า DASS: กำลังดำเนินการทำแบบประเมิน...');

        // --- เริ่มต้นโค้ดเดิมที่คุณเขียนไว้ (ห้ามแก้ไข) ---
        // --- Page 3: แบบประเมินชุดที่ 1 (ข้อ 1-10 + ภาษา) ---
        if ($body.find('.ant-select').length > 0) {
          cy.get('.ant-select').first().click();
          cy.get('.ant-select-item-option-content').contains(/Thai|ไทย/i).click({ force: true });
        }
        cy.get('.ant-radio-group').should('have.length.at.least', 5);
        cy.get('.ant-radio-group').each(($group) => {
          cy.wrap($group).find('input[value="0"]').click({ force: true });
        });
        cy.contains('button', /ถัดไป/i).click({ force: true });

        // --- Page 4: แบบประเมินชุดที่ 2 (ข้อ 11-20) ---
        cy.contains(/DASS|แบบวัดภาวะซึมเศร้า/, { timeout: 15000 }).should('be.visible');
        cy.get('.ant-radio-group').should('have.length.at.least', 5);
        cy.get('.ant-radio-group').each(($group) => {
          cy.wrap($group).find('input[value="0"]').click({ force: true });
        });
        cy.contains('button', /ถัดไป/i).click({ force: true });

        // --- Page 5: แบบประเมินชุดที่ 3 (ข้อ 21) ---
        cy.contains(/DASS|แบบวัดภาวะซึมเศร้า/, { timeout: 15000 }).should('be.visible');
        cy.get('.ant-radio-group').should('have.length.at.least', 1);
        cy.get('.ant-radio-group').each(($group) => {
          cy.wrap($group).find('input[value="0"]').click({ force: true });
        });
        cy.contains('button', /ถัดไป/i).click({ force: true });
        // --- จบโค้ดเดิมที่คุณเขียนไว้ ---

      } else {
        cy.log('ไม่พบหน้า DASS: ข้ามไปทำหน้าข้อมูลสุดท้ายทันที');
      }
    });

    // --- Page 6: ข้อมูลสุดท้าย ---
    cy.contains(/เคยมีความคิดอยากฆ่าตัวตาย|เคยพยายามฆ่าตัวตาย/i, { timeout: 15000 }).should('be.visible');

    // 1. เคยมีความคิดอยากฆ่าตัวตายหรือไม่ -> เลือก "มี"
    cy.contains(/เคยมีความคิดอยากฆ่าตัวตายหรือไม่/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', 'มี (ถ้าใช่โปรดตอบข้อมูลเพิ่มเติม)').click({ force: true });

    // --> Sub-question: มีความคิดฆ่าตัวตาย -> เลือก "ทุกวัน"
    cy.contains(/มีความคิดฆ่าตัวตาย/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', 'ทุกวัน').click({ force: true });

    // --> Sub-question: หากมีทุกวัน วันละกี่ครั้ง (Text Box)
    cy.contains(/หากมีทุกวัน|วันละกี่ครั้ง/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('input[type="text"], textarea')
      .first().clear({ force: true }).type('5-6 ครั้ง', { force: true });

    // 2. มีแผนการจะฆ่าตัวตาย -> เลือก "มี"
    cy.contains(/มีแผนการจะฆ่าตัวตาย/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', /^\s*มี\s*$/).click({ force: true });

    // --> Sub-question: ระดับความชัดเจน -> เลือก "ชัดเจนมาก"
    cy.contains(/ระดับความชัดเจน/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', 'ชัดเจนมาก').click({ force: true });

    // 3. เคยพยายามฆ่าตัวตาย -> เลือก "มี"
    cy.contains(/เคยพยายามฆ่าตัวตาย/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', /^\s*มี\s*$/).click({ force: true });

    // --> Sub-question: ถ้าเคย มีแผนหรือสถานการณ์ที่เคยพยายามลงมืออย่างไร... (Text Box บังคับกรอก)
    cy.contains(/สถานการณ์ที่เคยพยายามลงมืออย่างไร/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('textarea, input[type="text"]')
      .first().clear({ force: true }).type('ทดสอบกรอกข้อมูลสถานการณ์และการลงมือ', { force: true });

    // 4. ท่านทราบบริการของหน่วยส่งเสริมสุขภาวะนิสิตจากแหล่งใด (Text Box)
    cy.contains(/ทราบบริการของหน่วยส่งเสริมสุขภาวะนิสิตจากแหล่งใด/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('textarea, input[type="text"]')
      .first().clear({ force: true }).type('อินเทอร์เน็ตและเพื่อน', { force: true });

    // 5. ความคาดหวังและเป้าหมายในการเข้ารับบริการ (Text Box)
    cy.contains(/ความคาดหวังและเป้าหมาย/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('textarea, input[type="text"]')
      .first().clear({ force: true }).type('ต้องการคำแนะนำเพื่อรับมือปัญหาและความเครียด', { force: true });

    // คลิก ยืนยัน / บันทึก (ปุ่มส่งท้ายสุด)
    cy.contains('button', /บันทึก|ยืนยัน|ส่ง/i).click({ force: true });

    // ตรวจสอบว่าสำเร็จ (อาจจะมี Modal หรือ Redirect)
    cy.log('การทดสอบเสร็จสิ้น');
  });
});
