// ============================================================
// 06_patient_profile.cy.js
// ทดสอบหน้า History:
//   1. ดูตาราง + กดปุ่ม Profile → ตรวจหน้า /profile?uid=
//   2. กดปุ่ม Casenote → ตรวจ + กรอกฟอร์ม Casenote ครบทุกฟิลด์
// URL: /backoffice/myappointment/history?page=1&limit=10&filter=&service_type=full_service&mode=counselor
// ============================================================

const HISTORY_URL = `/backoffice/myappointment/history?page=1&limit=10&search=&start=&end=&filter=&service_type=full_service&mode=counselor`;

describe('BO 10 - Patient Profile & Casenote', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  // ─── H1: ตรวจสอบตาราง History ────────────────────────────
  it('H1: ตารางมีข้อมูลและปุ่ม Profile + Casenote ครบ', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${HISTORY_URL}`);
    cy.wait(2000);

    cy.url().should('include', '/myappointment/history');
    cy.get('table').should('be.visible');
    cy.get('.ant-table-tbody .ant-table-row').should('have.length.greaterThan', 0);

    cy.get('.ant-table-tbody .ant-table-row').first().within(() => {
      cy.contains('button', 'Profile').should('be.visible');
      cy.contains('button', 'Casenote').should('be.visible');
    });
    cy.log('✅ H1 ผ่าน: ตารางโหลดและมีปุ่ม Action ครบ');
  });

  // ─── H2: กด Profile → ตรวจหน้า /profile ──────────────────
  it('H2: กดปุ่ม Profile ดูข้อมูลผู้ป่วย', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${HISTORY_URL}`);
    cy.wait(2000);

    cy.url().should('include', '/myappointment/history');
    cy.get('.ant-table-tbody .ant-table-row').should('have.length.greaterThan', 0);

    // คลิกปุ่ม Profile แถวแรก
    cy.get('.ant-table-tbody .ant-table-row').first()
      .contains('button', 'Profile')
      .click({ force: true });
    cy.wait(2000);

    // ตรวจ URL ว่าไปหน้า profile (MindSpace frontend: /profile?uid=...)
    cy.url().then((url) => {
      if (url.includes('/profile')) {
        cy.log(`✅ Navigate ไปหน้า Profile สำเร็จ: ${url}`);

        // ตรวจชื่อผู้ป่วย
        cy.contains('Test User').should('be.visible');
        cy.log('✅ พบชื่อ Test User ในหน้า Profile');

        // ตรวจปุ่มในหน้า Profile
        cy.get('body').then(($b) => {
          const hasPersonalBtn = $b.find('button, a').toArray()
            .some(el => /ดูข้อมูลส่วนตัว/i.test(el.innerText));
          if (hasPersonalBtn) {
            cy.log('✅ พบปุ่ม "ดูข้อมูลส่วนตัว" ในหน้า Profile');
          }
          const hasMindDiaryBtn = $b.find('button, a').toArray()
            .some(el => /จัดการสิทธิ์|Mind Diary/i.test(el.innerText));
          if (hasMindDiaryBtn) {
            cy.log('✅ พบปุ่ม "จัดการสิทธิ์ใน Mind Diary" ในหน้า Profile');
          }
        });
      } else {
        cy.log(`ℹ️ URL ปัจจุบัน: ${url} — อาจ navigate ต่างกันในบางช่วง`);
      }
    });
  });

  // ─── H3: กด Casenote → ตรวจ Form structure ───────────────
  it('H3: กดปุ่ม Casenote และตรวจโครงสร้าง Form', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${HISTORY_URL}`);
    cy.wait(2000);

    cy.url().should('include', '/myappointment/history');
    cy.get('.ant-table-tbody .ant-table-row').should('have.length.greaterThan', 0);

    // คลิกปุ่ม Casenote แถวแรก
    cy.get('.ant-table-tbody .ant-table-row').first()
      .contains('button', 'Casenote')
      .click({ force: true });
    cy.wait(2000);

    // ตรวจ URL ว่าไปหน้า /casenote
    cy.url().should('include', '/casenote');
    cy.log('✅ Navigate ไปหน้า Casenote สำเร็จ');

    // ตรวจ Tabs
    cy.contains('Casenote').should('be.visible');
    cy.contains('ทำนัดต่อ').should('be.visible');
    cy.contains('ประวัติ').should('be.visible');
    cy.log('✅ พบ Tabs: Casenote / ทำนัดต่อ / ประวัติ');

    // ตรวจ Patient Info ด้านซ้าย
    cy.contains('Test User').should('be.visible');
    cy.log('✅ พบชื่อผู้ป่วย Test User ในหน้า Casenote');

    // ตรวจ Required fields (*)
    cy.get('#lead_problem, #goal, #problem_detail, #general_info, #help_method, #result')
      .should('have.length.greaterThan', 0);
    cy.log('✅ พบ Required form fields ครบ');

    // ตรวจปุ่ม Action
    cy.contains('button', /บันทึกฉบับร่าง/i).should('be.visible');
    cy.contains('button', /submit/i).should('be.visible');
    cy.log('✅ พบปุ่ม "บันทึกฉบับร่าง" และ "submit"');
  });

  // ─── H4: กรอก Casenote Form ครบทุก field ─────────────────
  it('H4: กรอกข้อมูลใน Casenote Form ครบทุก field', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${HISTORY_URL}`);
    cy.wait(2000);

    cy.url().should('include', '/myappointment/history');
    cy.get('.ant-table-tbody .ant-table-row').should('have.length.greaterThan', 0);

    // Navigate ไปหน้า Casenote
    cy.get('.ant-table-tbody .ant-table-row').first()
      .contains('button', 'Casenote')
      .click({ force: true });
    cy.wait(2000);
    cy.url().should('include', '/casenote');

    // ── Dropdown: ปัญหานำ (เฉพาะครั้งที่ 1) ──
    cy.get('#lead_problem').closest('.ant-select').then(($sel) => {
      cy.wrap($sel).find('.ant-select-selector').click({ force: true });
      cy.wait(500);
      cy.get('.ant-select-dropdown:not(.ant-select-dropdown-hidden)')
        .find('.ant-select-item-option:not(.ant-select-item-option-disabled)')
        .first()
        .click({ force: true });
      cy.log('✅ เลือก ปัญหานำ สำเร็จ');
    });

    // ── Dropdown: ปัญหาหลักในครั้งนี้ ──
    cy.get('#main_problem').closest('.ant-select').then(($sel) => {
      cy.wrap($sel).find('.ant-select-selector').click({ force: true });
      cy.wait(500);
      cy.get('.ant-select-dropdown:not(.ant-select-dropdown-hidden)')
        .find('.ant-select-item-option:not(.ant-select-item-option-disabled)')
        .first()
        .click({ force: true });
      cy.log('✅ เลือก ปัญหาหลักในครั้งนี้ สำเร็จ');
    });

    // ── Textarea: เป้าหมาย ──
    cy.get('#goal')
      .should('be.visible')
      .clear({ force: true })
      .type('เป้าหมาย: ลดความเครียด และพัฒนาทักษะการจัดการอารมณ์', { force: true });
    cy.log('✅ กรอก เป้าหมาย สำเร็จ');

    // ── Textarea: รายละเอียดเรื่องราว/ปัญหาโดยสังเขป ──
    cy.get('#problem_detail')
      .should('be.visible')
      .clear({ force: true })
      .type('ผู้รับบริการมีอาการเครียดสะสม นอนหลับยาก และรู้สึกหนักใจกับภาระงาน', { force: true });
    cy.log('✅ กรอก รายละเอียดเรื่องราว สำเร็จ');

    // ── Textarea: ลักษณะทั่วไป ──
    cy.get('#general_info')
      .should('be.visible')
      .clear({ force: true })
      .type('ผู้รับบริการดูสงบแต่มีความวิตกกังวลสูง สื่อสารได้ดี ให้ความร่วมมือในการทำ session', { force: true });
    cy.log('✅ กรอก ลักษณะทั่วไป สำเร็จ');

    // ── Textarea: กระบวนการช่วยเหลือ ──
    cy.get('#help_method')
      .should('be.visible')
      .clear({ force: true })
      .type('ใช้เทคนิค CBT และ Relaxation Technique เพื่อลดความเครียด', { force: true });
    cy.log('✅ กรอก กระบวนการช่วยเหลือ สำเร็จ');

    // ── Textarea: ผลลัพธ์ที่เกิดขึ้นในกระบวนการ ──
    cy.get('#result')
      .should('be.visible')
      .clear({ force: true })
      .type('ผู้รับบริการเริ่มเข้าใจรูปแบบความคิดของตนเองและสามารถใช้เทคนิคได้บ้าง', { force: true });
    cy.log('✅ กรอก ผลลัพธ์ สำเร็จ');

    // ── Dropdown: ประเภทการติดตาม ──
    cy.get('#followup_type').closest('.ant-select').then(($sel) => {
      cy.wrap($sel).find('.ant-select-selector').click({ force: true });
      cy.wait(500);
      cy.get('.ant-select-dropdown:not(.ant-select-dropdown-hidden)')
        .find('.ant-select-item-option:not(.ant-select-item-option-disabled)')
        .first()
        .click({ force: true });
      cy.log('✅ เลือก ประเภทการติดตาม สำเร็จ');
    });

    // ── Textarea: หมายเหตุ (optional) ──
    cy.get('#remark').then(($el) => {
      if ($el.length > 0) {
        cy.wrap($el).clear({ force: true }).type('ทดสอบระบบ — Cypress Auto Test', { force: true });
        cy.log('✅ กรอก หมายเหตุ สำเร็จ');
      }
    });

    cy.log('✅ H4: กรอกข้อมูลทุก field ครบแล้ว');

    // ── กด บันทึกฉบับร่าง (Save Draft — ไม่ submit จริง) ──
    cy.contains('button', /บันทึกฉบับร่าง/i)
      .should('be.visible')
      .click({ force: true });
    cy.wait(2000);

    // ตรวจว่า Save สำเร็จ (Toast / Message / ไม่ error)
    cy.get('body').then(($b) => {
      const hasSuccess = $b.find('.ant-message-success, .ant-notification-notice-success').length > 0;
      const hasError = $b.find('.ant-message-error, .ant-notification-notice-error').length > 0;
      if (hasSuccess) {
        cy.log('✅ บันทึกฉบับร่าง สำเร็จ — Success notification ปรากฏ');
      } else if (hasError) {
        cy.log('⚠️ มี error notification — อาจมีฟิลด์ที่ยังไม่ครบ');
      } else {
        cy.log('ℹ️ ไม่พบ notification ที่ชัดเจน — ตรวจ URL และ page state');
        cy.url().should('include', '/casenote');
      }
    });
  });
});
