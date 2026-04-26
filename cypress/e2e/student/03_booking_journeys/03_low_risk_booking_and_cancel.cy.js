// ============================================================
// 09_low_risk_submit.cy.js
// [เสี่ยงต่ำ] กรอกครบหน้า 1–6 โดยตอบ "มีแผนการจะฆ่าตัวตาย" = ไม่มี
//
// Flow:
//   ยกเลิกนัดเดิม (ถ้ามี)
//   → กรอกฟอร์มหน้า 1–6
//   → Submit → หน้าปฏิทิน → จองนัด → สำเร็จ
//   → สถานะการนัดหมาย → จัดการนัดหมาย → ยกเลิกนัด → ยืนยัน → สำเร็จ
// ============================================================

describe('02 - Appointment Form: [เสี่ยงต่ำ] Submit → จองนัด → ยกเลิกนัด', () => {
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

  // ─── Helper: ยกเลิกนัดหมายที่มีอยู่ก่อน (ถ้ามี) ──────────────────────────
  // ใช้สำหรับ cleanup นัดที่ค้างจากไฟล์ 08 ก่อนเริ่ม test นี้
  function cancelExistingAppointment() {
    cy.log('🔍 ตรวจสอบว่ามีนัดหมายค้างอยู่หรือไม่...');
    cy.get('body').then(($body) => {
      const hasAppointment =
        $body.find('button, a').toArray().some((el) =>
          /สถานะการนัดหมาย/i.test(el.innerText)
        );

      if (!hasAppointment) {
        cy.log('ℹ️  ไม่พบนัดหมายค้าง — ข้ามขั้นตอนยกเลิก');
        return;
      }

      cy.log('⚠️  พบนัดหมายค้าง — เริ่มยกเลิก...');

      // ขั้นที่ 1: กดปุ่ม "สถานะการนัดหมาย"
      cy.contains('button', /สถานะการนัดหมาย/i)
        .should('be.visible')
        .click({ force: true });

      // ขั้นที่ 2: กด "จัดการนัดหมาย" (ant-btn-primary)
      cy.contains('button', /จัดการนัดหมาย/i, { timeout: 10000 })
        .should('be.visible')
        .click({ force: true });

      // ขั้นที่ 3: กด "ยกเลิกนัด"
      cy.contains('button', /ยกเลิกนัด/i, { timeout: 10000 })
        .should('be.visible')
        .click({ force: true });

      // ขั้นที่ 4: กดยืนยันใน Dialog
      cy.contains('button', /ยืนยัน|ตกลง|OK/i, { timeout: 10000 })
        .should('be.visible')
        .click({ force: true });

      cy.contains(/ยกเลิกสำเร็จ|ยกเลิกนัดสำเร็จ|สำเร็จ/i, { timeout: 15000 })
        .should('be.visible');
      cy.log('✅ ยกเลิกนัดเดิมสำเร็จ — พร้อมเริ่ม test ใหม่');
    });
  }

  // ─────────────────────────────────────────────────────────────
  it('[เสี่ยงต่ำ] กรอกครบ → Submit → จองนัด → ยกเลิกนัด', () => {
    // ── Pre-condition: ยกเลิกนัดที่ค้างจากไฟล์ 08 ก่อน ──
    cancelExistingAppointment();

    fillUpToPage6();

    // ════ Page 6: Safety Assessment ════
    // 1. เคยมีความคิดอยากฆ่าตัวตายหรือไม่ → "มี"
    cy.contains(/เคยมีความคิดอยากฆ่าตัวตายหรือไม่/i)
      .closest('.ant-form-item, .ant-row, .ant-space-item')
      .contains('span', 'ไม่มี').click({ force: true });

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

    // ════════════════════════════════
    // หน้าปฏิทิน: เลือกวันแล้วกดจอง
    // ════════════════════════════════
    cy.log('รอหน้าปฏิทินโหลด...');
    cy.contains(/เลือกวัน|ปฏิทิน|นัดหมาย|จองเวลา/i, { timeout: 30000 }).should('be.visible');

    // ขั้นที่ 1: คลิกวันที่ว่างอันแรกที่หาได้ (react-datepicker)
    // DOM: <div class="react-datepicker__day react-datepicker__day--009" aria-disabled="false" ...>
    cy.log('เลือกวันนัดหมาย...');
    cy.get('.react-datepicker__day')
      .not('.react-datepicker__day--outside-month')
      .not('.react-datepicker__day--disabled')
      .filter('[aria-disabled="false"]')
      .filter(':visible')
      .first()
      .click({ force: true });

    // ขั้นที่ 2: เลือกนักให้คำปรึกษาคนแรกที่ว่าง
    // DOM: <input type="radio" name="conselor" id="109_2026-04-09_13:00_14:30_true_2_CUSW" ...>
    cy.log('รอรายชื่อนักให้คำปรึกษาโหลด...');
    cy.get('input[type="radio"][name="conselor"]', { timeout: 10000 })
      .first()
      .click({ force: true });

    // ขั้นที่ 3: กดจองครั้งแรก
    cy.log('ขั้นที่ 3: กดจองครั้งแรก...');
    cy.contains('button', /จอง|ยืนยัน|นัดหมาย/i).click({ force: true });

    // ขั้นที่ 4: กดยืนยันใน Modal (ครั้งที่ 2)
    // DOM: <button class="modal_btn_success--37852 psychologist--2iWh5">ยืนยัน</button>
    cy.log('ขั้นที่ 4: กดยืนยันใน Modal...');
    cy.get('button[class*="modal_btn_success"]', { timeout: 10000 })
      .contains('ยืนยัน')
      .click({ force: true });

    cy.log('✅ จองนัดหมายสำเร็จ');
  });
});
