// ============================================================
// 08_high_risk_submit.cy.js
// [เสี่ยงสูง] กรอกครบหน้า 1–6 โดยตอบ "มีแผนการจะฆ่าตัวตาย" = มี
// Submit → ตรวจสอบว่าระบบส่งไปหน้าเบอร์ฉุกเฉิน
// ============================================================

describe('02 - Appointment Form: [เสี่ยงสูง] Submit → หน้าเบอร์ฉุกเฉิน', () => {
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
    problems: '[ทดสอบระบบ] นี้คือการทดสอบระบบ ไม่ใช่การนัดหมายจริง กรุณายกเลิกหลังดำเนินการ',
  };

  // ─── Helper: กรอกหน้า 1–5 แล้วรอหน้า 6 ─────────────────────────────────
  function fillUpToPage6() {
    cy.get('body').then(($body) => {
      if ($body.find('button:contains("ยอมรับ")').length > 0) {
        cy.contains('button', 'ยอมรับ').click({ force: true });
      }
    });

    // Page 1
    cy.fillAppointmentFormPage1(data);

    cy.scrollTo('bottom');
    cy.contains('button', /ถัดไป/i).click({ force: true });

    // Page 2
    cy.contains(/ปัญหา.*เรื่องราวที่มาพบ/, { timeout: 15000 }).should('be.visible');
    cy.get('textarea').clear({ force: true }).type(data.problems, { force: true });
    cy.contains('button', /ถัดไป/i).click({ force: true });

    // Pages 3–5: DASS-21 (ถ้ามี)
    cy.get('body').then(($body) => {
      const hasDass = $body.text().includes('DASS') || $body.text().includes('แบบวัดภาวะซึมเศร้า');
      if (hasDass) {
        cy.log('ตรวจพบหน้า DASS...');
        if ($body.find('.ant-select').length > 0) {
          cy.get('.ant-select').first().click();
          cy.get('.ant-select-item-option-content').contains(/Thai|ไทย/i).click({ force: true });
        }
        cy.get('.ant-radio-group').should('have.length.at.least', 5);
        cy.get('.ant-radio-group').each(($g) => cy.wrap($g).find('input[value="0"]').click({ force: true }));
        cy.contains('button', /ถัดไป/i).click({ force: true });
        cy.contains(/DASS|แบบวัดภาวะซึมเศร้า/, { timeout: 15000 }).should('be.visible');
        cy.get('.ant-radio-group').should('have.length.at.least', 5);
        cy.get('.ant-radio-group').each(($g) => cy.wrap($g).find('input[value="0"]').click({ force: true }));
        cy.contains('button', /ถัดไป/i).click({ force: true });
        cy.contains(/DASS|แบบวัดภาวะซึมเศร้า/, { timeout: 15000 }).should('be.visible');
        cy.get('.ant-radio-group').should('have.length.at.least', 1);
        cy.get('.ant-radio-group').each(($g) => cy.wrap($g).find('input[value="0"]').click({ force: true }));
        cy.contains('button', /ถัดไป/i).click({ force: true });
      }
    });

    cy.contains(/เคยมีความคิดอยากฆ่าตัวตาย|เคยพยายามฆ่าตัวตาย/i, { timeout: 15000 }).should('be.visible');
  }

  // ─────────────────────────────────────────────────────────────
  it('[เสี่ยงสูง] กรอกครบ → Submit → ไปหน้าเบอร์ฉุกเฉิน', () => {
    fillUpToPage6();

    // ════ Page 6: Safety Assessment ════
    // 1. เคยมีความคิดอยากฆ่าตัวตายหรือไม่ → "มี"
    cy.contains(/เคยมีความคิดอยากฆ่าตัวตายหรือไม่/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', 'มี (ถ้าใช่โปรดตอบข้อมูลเพิ่มเติม)').click({ force: true });

    // → Sub: มีความคิดฆ่าตัวตาย → "ทุกวัน"
    cy.contains(/มีความคิดฆ่าตัวตาย/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', 'ทุกวัน').click({ force: true });

    // → Sub: หากมีทุกวัน วันละกี่ครั้ง
    cy.contains(/หากมีทุกวัน|วันละกี่ครั้ง/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('input[type="text"], textarea')
      .first().clear({ force: true }).type('[ทดสอบระบบ]', { force: true });

    // 2. มีแผนการจะฆ่าตัวตาย → "มี" (เสี่ยงสูง)
    cy.contains(/มีแผนการจะฆ่าตัวตาย/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', /^\s*มี\s*$/).click({ force: true });

    // → Sub: ระดับความชัดเจน → "ชัดเจนมาก"
    cy.contains(/ระดับความชัดเจน/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', 'ชัดเจนมาก').click({ force: true });

    // 3. เคยพยายามฆ่าตัวตาย → "มี"
    cy.contains(/เคยพยายามฆ่าตัวตาย/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', /^\s*มี\s*$/).click({ force: true });

    // → Sub: สถานการณ์ที่เคยพยายามลงมืออย่างไร
    cy.contains(/สถานการณ์ที่เคยพยายามลงมืออย่างไร/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('textarea, input[type="text"]')
      .first().clear({ force: true }).type('[ทดสอบระบบ] ไม่ใช่เหตุการณ์จริง', { force: true });

    // 4. ทราบบริการจากแหล่งใด
    cy.contains(/ทราบบริการของหน่วยส่งเสริมสุขภาวะนิสิตจากแหล่งใด/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('textarea, input[type="text"]')
      .first().clear({ force: true }).type('[ทดสอบระบบ] QA Engineer', { force: true });

    // 5. ความคาดหวังและเป้าหมาย
    cy.contains(/ความคาดหวังและเป้าหมาย/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('textarea, input[type="text"]')
      .first().clear({ force: true }).type('[ทดสอบระบบ] ตรวจสอบการทำงานของระบบ', { force: true });

    // ── Submit (ครั้งที่ 1) ──
    cy.contains('button', /บันทึก|ยืนยัน|ส่ง/i).click({ force: true });

    // รอ Modal ยืนยัน (ถ้ามี) → กดอีกครั้ง
    cy.get('body').then(($body) => {
      const hasModal =
        $body.find('.ant-modal-confirm, .ant-modal-body, [role="dialog"]').length > 0;
      if (hasModal) {
        cy.log('ตรวจพบ Confirmation Modal: กำลังกดยืนยัน...');
        cy.get('.ant-modal-confirm, .ant-modal-body, [role="dialog"]')
          .contains('button', /ยืนยัน|ตกลง|OK|บันทึก/i)
          .click({ force: true });
      } else {
        cy.contains('button', /บันทึก|ยืนยัน|ส่ง/i).click({ force: true });
      }
    });

    // ตรวจสอบว่าไปถึงหน้าเบอร์ฉุกเฉิน
    cy.contains(/นัดหมายที่นิสิตทำเข้ามาจะอยู่ในระบบนัดแบบ Fast Track/i, { timeout: 30000 })
      .should('be.visible');
    cy.log('✅ [เสี่ยงสูง] Submit สำเร็จ → หน้าเบอร์ฉุกเฉิน');

  });

});
