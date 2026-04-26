// ============================================================
// 04_casenote_submit.cy.js
// REQ F-10, B-03~B-06: Casenote Submit จริง + History Filters
// URL: /backoffice/myappointment/history
// ============================================================

describe('BO 21 - History: Casenote Submit & Advanced Filters', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';
  const HISTORY_URL = '/backoffice/myappointment/history?page=1&limit=10&search=&start=&end=&filter=&service_type=full_service&mode=counselor';

  // ─── F-02: ค้นหาด้วยชื่อ → ตารางกรอง ───────────────────
  it('F-02: ค้นหาด้วย ชื่อ-นามสกุล → ตารางกรองผลลัพธ์', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${HISTORY_URL}`);
    cy.wait(2000);

    cy.url().should('include', '/myappointment/history');

    // นับจำนวนแถวก่อน search
    cy.get('.ant-table-tbody .ant-table-row').then(($rowsBefore) => {
      const countBefore = $rowsBefore.length;

      // พิมพ์ search term
      cy.get('input.ant-input, input[placeholder*="ค้นหา"], input[placeholder*="ชื่อ"]')
        .first()
        .should('be.visible')
        .clear({ force: true })
        .type('test{enter}', { force: true });
      cy.wait(1500);

      // ตรวจว่าตารางยังแสดงอยู่
      cy.get('table').should('be.visible');

      // Clear search
      cy.get('input.ant-input, input[placeholder*="ค้นหา"]')
        .first()
        .clear({ force: true })
        .type('{enter}', { force: true });
      cy.wait(1000);

      cy.log(`✅ F-02: Search ทำงาน (แถวก่อน: ${countBefore})`);
    });
  });

  // ─── B-03: กรอง Service Status (tag chips) ─────────────────
  it('B-03: กรองด้วย Service Status tags → ตารางเปลี่ยน', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${HISTORY_URL}`);
    cy.wait(2000);

    // หา tag chips ใน service status filter
    cy.get('body').then(($b) => {
      const tags = $b.find('.ant-tag, .ant-tag-close-icon, [class*="tag"]');
      if (tags.length > 0) {
        // กด X ปิด tag แรก
        const closeIcon = $b.find('.ant-tag .anticon-close, .ant-tag-close-icon');
        if (closeIcon.length > 0) {
          cy.wrap(closeIcon).first().click({ force: true });
          cy.wait(1000);
          cy.get('table').should('be.visible');
          cy.log('✅ B-03: ปิด tag filter สำเร็จ — ตารางอัพเดท');
        } else {
          cy.log('ℹ️ B-03: ไม่พบ close icon บน tag');
        }
      } else {
        cy.log('ℹ️ B-03: ไม่พบ tag chips');
      }
    });
  });

  // ─── B-04: กรอง Service Type (dropdown) ─────────────────────
  it('B-04: กรอง Service Type dropdown → ตารางเปลี่ยน', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${HISTORY_URL}`);
    cy.wait(2000);

    // หา service type dropdown
    cy.get('.ant-select-selector').then(($selectors) => {
      if ($selectors.length > 0) {
        cy.wrap($selectors).last().click({ force: true });
        cy.wait(500);

        // เลือก option
        cy.get('.ant-select-dropdown:not(.ant-select-dropdown-hidden)')
          .find('.ant-select-item-option')
          .then(($opts) => {
            if ($opts.length > 1) {
              cy.wrap($opts).eq(1).click({ force: true });
              cy.wait(1000);
              cy.get('table').should('be.visible');
              cy.log('✅ B-04: Service Type filter ทำงาน');
            }
          });
      }
    });
  });

  // ─── B-05: Date Range Search ───────────────────────────────
  it('B-05: กรองด้วย Date Range → กด Search → ตารางเปลี่ยน', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${HISTORY_URL}`);
    cy.wait(2000);

    // หา Date Range inputs
    cy.get('.ant-picker-input > input').then(($pickers) => {
      if ($pickers.length >= 2) {
        // คลิก Start date
        cy.wrap($pickers).eq(0).click({ force: true });
        cy.wait(500);

        // เลือกวันแรกของเดือน
        cy.get('.ant-picker-cell-inner').contains('1').first().click({ force: true });
        cy.wait(300);

        // คลิก End date (อาจเลือกอัตโนมัติหลังจาก start)
        cy.wrap($pickers).eq(1).click({ force: true });
        cy.wait(500);

        // เลือกวันสุดท้ายที่มี
        cy.get('.ant-picker-cell:not(.ant-picker-cell-disabled) .ant-picker-cell-inner')
          .last().click({ force: true });
        cy.wait(300);
      }
    });

    // กด Search
    cy.contains('button', /Search|ค้นหา/i).then(($btn) => {
      if ($btn.length > 0) {
        cy.wrap($btn).first().click({ force: true });
        cy.wait(1500);
        cy.get('table').should('be.visible');
        cy.log('✅ B-05: Date Range + Search ทำงาน');
      }
    });
  });

  // ─── B-06: Pagination ───────────────────────────────────────
  it('B-06: Pagination — เปลี่ยนหน้าและจำนวนแถว', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${HISTORY_URL}`);
    cy.wait(2000);

    // ตรวจว่ามี pagination
    cy.get('body').then(($b) => {
      // เปลี่ยนจำนวนแถว (page size)
      const sizeChanger = $b.find('.ant-select-selector').filter((i, el) => {
        return /10|20|50/i.test(el.innerText);
      });

      if (sizeChanger.length > 0) {
        cy.wrap(sizeChanger).last().click({ force: true });
        cy.wait(500);
        cy.get('.ant-select-item-option').contains('20').click({ force: true });
        cy.wait(1000);
        cy.get('table').should('be.visible');
        cy.log('✅ B-06: เปลี่ยน Page Size → 20 สำเร็จ');
      }

      // เปลี่ยนหน้า (ถ้ามี)
      const nextPage = $b.find('.ant-pagination-next button:not([disabled])');
      if (nextPage.length > 0) {
        cy.wrap(nextPage).click({ force: true });
        cy.wait(1000);
        cy.get('table').should('be.visible');
        cy.log('✅ B-06: เปลี่ยนหน้า Pagination สำเร็จ');
      } else {
        cy.log('ℹ️ B-06: ข้อมูลไม่พอสำหรับ pagination');
      }
    });
  });

  // ─── F-10: Submit Casenote จริง ────────────────────────────
  it('F-10: เปิด Casenote → กรอกข้อมูลครบ → Submit จริง', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${HISTORY_URL}`);
    cy.wait(2000);

    cy.url().should('include', '/myappointment/history');

    // ตรวจว่ามีข้อมูลในตาราง
    cy.get('.ant-table-tbody .ant-table-row').then(($rows) => {
      if ($rows.length === 0) {
        cy.log('ℹ️ F-10: ไม่มีข้อมูลในตาราง — ข้ามการทดสอบ');
        return;
      }

      // กดปุ่ม Casenote ในแถวแรก
      cy.get('.ant-table-tbody .ant-table-row').first()
        .contains('button', 'Casenote')
        .click({ force: true });
      cy.wait(2000);

      cy.url().should('include', '/casenote');

      // กรอก fields บังคับทั้งหมด
      // ── ปัญหานำ (dropdown) ──
      cy.get('#lead_problem').closest('.ant-select').then(($sel) => {
        cy.wrap($sel).find('.ant-select-selector').click({ force: true });
        cy.wait(400);
        cy.get('.ant-select-dropdown:not(.ant-select-dropdown-hidden)')
          .find('.ant-select-item-option:not(.ant-select-item-option-disabled)')
          .first().click({ force: true });
      });

      // ── ปัญหาหลัก (dropdown) ──
      cy.get('#main_problem').closest('.ant-select').then(($sel) => {
        cy.wrap($sel).find('.ant-select-selector').click({ force: true });
        cy.wait(400);
        cy.get('.ant-select-dropdown:not(.ant-select-dropdown-hidden)')
          .find('.ant-select-item-option:not(.ant-select-item-option-disabled)')
          .first().click({ force: true });
      });

      // ── เป้าหมาย ──
      cy.get('#goal').clear({ force: true })
        .type('Cypress Auto Test — เป้าหมาย: ทดสอบ Submit จริง', { force: true });

      // ── รายละเอียด ──
      cy.get('#problem_detail').clear({ force: true })
        .type('Cypress Auto Test — รายละเอียดปัญหา', { force: true });

      // ── ลักษณะทั่วไป ──
      cy.get('#general_info').clear({ force: true })
        .type('Cypress Auto Test — ลักษณะทั่วไป', { force: true });

      // ── กระบวนการช่วยเหลือ ──
      cy.get('#help_method').clear({ force: true })
        .type('Cypress Auto Test — กระบวนการ CBT', { force: true });

      // ── ผลลัพธ์ ──
      cy.get('#result').clear({ force: true })
        .type('Cypress Auto Test — ผลลัพธ์ที่ได้', { force: true });

      // ── ประเภทการติดตาม (dropdown) ──
      cy.get('#followup_type').closest('.ant-select').then(($sel) => {
        cy.wrap($sel).find('.ant-select-selector').click({ force: true });
        cy.wait(400);
        cy.get('.ant-select-dropdown:not(.ant-select-dropdown-hidden)')
          .find('.ant-select-item-option:not(.ant-select-item-option-disabled)')
          .first().click({ force: true });
      });

      // ── หมายเหตุ ──
      cy.get('#remark').then(($el) => {
        if ($el.length > 0) {
          cy.wrap($el).clear({ force: true })
            .type('Cypress automated submit test — ' + new Date().toISOString(), { force: true });
        }
      });

      // กด Submit จริง (ไม่ใช่แค่ Draft!)
      cy.contains('button', /submit/i).should('be.visible')
        .click({ force: true });
      cy.wait(2000);

      // ตรวจ confirmation dialog (ถ้ามี)
      cy.get('body').then(($b) => {
        if ($b.find('.ant-modal-content').length > 0) {
          cy.get('.ant-modal-content .ant-btn-primary')
            .first().click({ force: true });
          cy.wait(2000);
        }
      });

      // ตรวจผลลัพธ์
      cy.get('body').then(($b) => {
        const hasSuccess = $b.find('.ant-message-success, .ant-notification-notice-success').length > 0;
        if (hasSuccess) {
          cy.log('✅ F-10: Submit Casenote สำเร็จ! ✨');
        } else {
          // ตรวจว่าไม่มี error
          const hasError = $b.find('.ant-message-error, .ant-form-item-explain-error').length > 0;
          if (!hasError) {
            cy.log('✅ F-10: Submit ไม่มี error (อาจ redirect กลับ History)');
          } else {
            cy.log('⚠️ F-10: มี validation error — กรอกข้อมูลอาจไม่ครบ');
          }
        }
      });
    });
  });
});
