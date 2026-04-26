// ============================================================
// 06b_questionnaire_validation.cy.js
// ทดสอบ Error Validation หน้า 6 (Safety Assessment)
// — ตรวจว่าฟิลด์บังคับแสดง error เมื่อไม่ได้กรอก / ไม่ติ๊ก radio
// ============================================================

describe('02 - Appointment Form: Page 6 Validation', () => {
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

  // ─── Helper: นำทางผ่านหน้า 1–5 อย่างรวดเร็วเพื่อไปถึงหน้า 6 ───────────────
  function fillUpToPage6() {
    // เคลียร์ Cookie Banner ถ้ามี
    cy.get('body').then(($body) => {
      if ($body.find('button:contains("ยอมรับ")').length > 0) {
        cy.contains('button', 'ยอมรับ').click({ force: true });
      }
    });

    // --- Page 1 ---
    cy.fillAppointmentFormPage1(data);

    cy.scrollTo('bottom');
    cy.contains('button', /ถัดไป/i).click({ force: true });

    // --- Page 2 ---
    cy.contains(/ปัญหา.*เรื่องราวที่มาพบ/, { timeout: 15000 }).should('be.visible');
    cy.get('textarea').clear({ force: true }).type(data.problems, { force: true });
    cy.contains('button', /ถัดไป/i).click({ force: true });

    // --- Pages 3–5: DASS (ถ้ามี) ---
    cy.get('body').then(($body) => {
      const hasDass = $body.text().includes('DASS') || $body.text().includes('แบบวัดภาวะซึมเศร้า');
      if (hasDass) {
        if ($body.find('.ant-select').length > 0) {
          cy.get('.ant-select').first().click();
          cy.get('.ant-select-item-option-content').contains(/Thai|ไทย/i).click({ force: true });
        }
        // Page 3
        cy.get('.ant-radio-group').should('have.length.at.least', 5);
        cy.get('.ant-radio-group').each(($g) => cy.wrap($g).find('input[value="0"]').click({ force: true }));
        cy.contains('button', /ถัดไป/i).click({ force: true });
        // Page 4
        cy.contains(/DASS|แบบวัดภาวะซึมเศร้า/, { timeout: 15000 }).should('be.visible');
        cy.get('.ant-radio-group').should('have.length.at.least', 5);
        cy.get('.ant-radio-group').each(($g) => cy.wrap($g).find('input[value="0"]').click({ force: true }));
        cy.contains('button', /ถัดไป/i).click({ force: true });
        // Page 5
        cy.contains(/DASS|แบบวัดภาวะซึมเศร้า/, { timeout: 15000 }).should('be.visible');
        cy.get('.ant-radio-group').should('have.length.at.least', 1);
        cy.get('.ant-radio-group').each(($g) => cy.wrap($g).find('input[value="0"]').click({ force: true }));
        cy.contains('button', /ถัดไป/i).click({ force: true });
      }
    });

    // ยืนยันว่าอยู่ที่ Page 6 แล้ว
    cy.contains(/เคยมีความคิดอยากฆ่าตัวตาย|เคยพยายามฆ่าตัวตาย/i, { timeout: 15000 }).should('be.visible');
  }

  // ─── Test: ตรวจสอบ Error เมื่อไม่กรอก / ไม่ติ๊ก ────────────────────────────
  it('หน้า 6 — แสดง error เมื่อไม่ตอบคำถามบังคับ (radio + text)', () => {
    fillUpToPage6();

    // ════════════════════════════════════════════════════════
    // รอบที่ 1: กด Submit โดยยังไม่ตอบอะไรเลย
    // ตรวจสอบ error เฉพาะ field ที่มองเห็นอยู่บนหน้า
    // (field ที่ซ่อนภายใต้เงื่อนไข conditional จะยังไม่โผล่)
    // ════════════════════════════════════════════════════════
    cy.contains('button', /บันทึก|ยืนยัน|ส่ง/i).click({ force: true });

    // ── 1. เคยมีความคิดอยากฆ่าตัวตายหรือไม่ (radio — required, มองเห็นเสมอ) ──
    cy.contains(/เคยมีความคิดอยากฆ่าตัวตายหรือไม่/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('.ant-form-item-explain-error')
      .should('be.visible')
      .and('not.be.empty');



    // ── 3. ทราบบริการจากแหล่งใด (text — required, มองเห็นเสมอ) ───────────────
    cy.contains(/ทราบบริการของหน่วยส่งเสริมสุขภาวะนิสิตจากแหล่งใด/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('.ant-form-item-explain-error')
      .should('be.visible')
      .and('not.be.empty');

    // ── 4. ความคาดหวังและเป้าหมาย (text — required, มองเห็นเสมอ) ─────────────
    cy.contains(/ความคาดหวังและเป้าหมาย/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('.ant-form-item-explain-error')
      .should('be.visible')
      .and('not.be.empty');

    cy.log('✅ รอบ 1: error ของ field ที่มองเห็นอยู่ทุก field แสดงถูกต้อง');

    // ════════════════════════════════════════════════════════
    // รอบที่ 2: เลือก "มี" ข้อแรก → sub-question "มีแผนการจะฆ่าตัวตาย" โผล่
    //           กด Submit อีกครั้ง → ตรวจ error ของ sub-question
    // ════════════════════════════════════════════════════════

    // เลือก "มี" เพื่อเปิด conditional sub-question
    cy.contains(/เคยมีความคิดอยากฆ่าตัวตายหรือไม่/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', 'มี (ถ้าใช่โปรดตอบข้อมูลเพิ่มเติม)').click({ force: true });

    // รอให้ sub-question โผล่
    cy.contains(/มีแผนการจะฆ่าตัวตาย/i, { timeout: 10000 }).should('be.visible');

    // กด Submit อีกครั้ง โดยยังไม่ตอบ sub-question
    cy.contains('button', /บันทึก|ยืนยัน|ส่ง/i).click({ force: true });

    // ── 5. มีแผนการจะฆ่าตัวตาย (radio — required, conditional sub-question) ───
    cy.contains(/มีแผนการจะฆ่าตัวตาย/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .find('.ant-form-item-explain-error')
      .should('be.visible')
      .and('not.be.empty');

    cy.log('✅ รอบ 2: error ของ conditional sub-question "มีแผนการจะฆ่าตัวตาย" แสดงถูกต้อง');
    cy.log('✅ ตรวจสอบ Error Validation (Page 6) ทั้งหมดเสร็จสิ้น');
  });
});
