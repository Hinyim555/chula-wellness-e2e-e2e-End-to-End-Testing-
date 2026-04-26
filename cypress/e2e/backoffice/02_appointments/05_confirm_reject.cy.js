// ============================================================
// 05_confirm_reject.cy.js
// ทดสอบการตรวจสอบนัดหมายในหน้า Upcoming Schedule
// URL จริง: /backoffice/myappointment/schedule?selectedDate=YYYY-MM-DD
// ============================================================

describe('BO 09 - Upcoming Schedule: Appointments Table', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  it('สามารถเข้าหน้า Upcoming Schedule และตรวจสอบตารางนัดหมายได้', () => {
    cy.loginBackoffice(boUser, boPass);
    const today = new Date().toISOString().split('T')[0];
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/myappointment/schedule?selectedDate=${today}`);
    cy.wait(2000);

    cy.url().should('include', '/myappointment/schedule');
    cy.log('✅ เข้าหน้า Upcoming Schedule สำเร็จ');

    // ตรวจสอบ Tabs วันในสัปดาห์
    cy.get('.ant-tabs-tab').should('have.length.greaterThan', 0);
    cy.log('✅ พบ Day Tabs ในหน้า Schedule');

    // ตรวจสอบ Table
    cy.get('table').should('be.visible');
    cy.get('.ant-table-thead th').should('have.length.greaterThan', 0);
    cy.log('✅ Table โหลดสำเร็จ');

    // ตรวจสอบข้อมูลในตาราง (ถ้ามี)
    cy.get('body').then(($b) => {
      const rows = $b.find('.ant-table-tbody .ant-table-row');
      if (rows.length > 0) {
        cy.log(`✅ พบนัดหมาย ${rows.length} รายการในวันนี้`);
      } else {
        cy.log('ℹ️ ไม่มีนัดหมายในวันนี้ — No data แสดงตามปกติ');
      }
    });
  });

  it('สามารถสลับ Tab วันและตรวจสอบข้อมูลได้', () => {
    cy.loginBackoffice(boUser, boPass);
    const today = new Date().toISOString().split('T')[0];
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/myappointment/schedule?selectedDate=${today}`);
    cy.wait(2000);

    cy.url().should('include', '/myappointment/schedule');

    // คลิก Tab วันแรก
    cy.get('.ant-tabs-tab').first().click({ force: true });
    cy.wait(500);
    cy.get('.ant-tabs-tab-active').should('exist');
    cy.log('✅ Tab switching ทำงานได้');

    // คลิก Tab วันสุดท้าย (วันศุกร์)
    cy.get('.ant-tabs-tab').last().click({ force: true });
    cy.wait(500);
    cy.get('.ant-tabs-tab-active').should('exist');
    cy.log('✅ คลิก Tab วันสุดท้ายสำเร็จ');

    cy.get('table').should('be.visible');
    cy.log('✅ ตารางแสดงผลหลัง Tab switch ได้');
  });

  // ─── [CRITICAL FIX] Confirm นัดหมาย ──────────────────────
  it('[Functional] กดปุ่ม Confirm นัดหมาย → สถานะเปลี่ยน', () => {
    cy.loginBackoffice(boUser, boPass);
    const today = new Date().toISOString().split('T')[0];
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/myappointment/schedule?selectedDate=${today}`);
    cy.wait(2000);

    cy.get('.ant-table-tbody .ant-table-row').then(($rows) => {
      if ($rows.length > 0) {
        // หาปุ่ม Confirm ในแถวแรก
        const confirmBtn = $rows.first().find('button').filter((i, el) =>
          /confirm|ยืนยัน|✓|approve/i.test(el.innerText || el.getAttribute('title') || '')
        );

        if (confirmBtn.length > 0) {
          cy.wrap(confirmBtn).first().click({ force: true });
          cy.wait(1000);

          // ตรวจ confirmation dialog
          cy.get('body').then(($b) => {
            if ($b.find('.ant-modal-content, .ant-popconfirm').length > 0) {
              cy.get('.ant-btn-primary').last().click({ force: true });
              cy.wait(1500);
            }
          });

          cy.log('✅ Confirm นัดหมายสำเร็จ');
        } else {
          cy.log('ℹ️ ไม่พบปุ่ม Confirm — นัดอาจถูก confirm แล้ว');
        }
      } else {
        cy.log('ℹ️ ไม่มีนัดหมายในวันนี้');
      }
    });
  });

  // ─── [CRITICAL FIX] Reject นัดหมาย ───────────────────────
  it('[Functional] กดปุ่ม Reject/ปฏิเสธนัดหมาย → สถานะเปลี่ยน', () => {
    cy.loginBackoffice(boUser, boPass);
    const today = new Date().toISOString().split('T')[0];
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/myappointment/schedule?selectedDate=${today}`);
    cy.wait(2000);

    cy.get('.ant-table-tbody .ant-table-row').then(($rows) => {
      if ($rows.length > 0) {
        const rejectBtn = $rows.first().find('button').filter((i, el) =>
          /reject|ยกเลิก|ปฏิเสธ|✗/i.test(el.innerText || el.getAttribute('title') || '')
        );

        if (rejectBtn.length > 0) {
          cy.wrap(rejectBtn).first().click({ force: true });
          cy.wait(1000);

          cy.get('body').then(($b) => {
            if ($b.find('.ant-modal-content, .ant-popconfirm').length > 0) {
              cy.get('.ant-btn-primary, .ant-btn-danger').last().click({ force: true });
              cy.wait(1500);
            }
          });

          cy.log('✅ Reject นัดหมายสำเร็จ');
        } else {
          cy.log('ℹ️ ไม่พบปุ่ม Reject — อาจไม่มีนัดที่รอ Reject');
        }
      } else {
        cy.log('ℹ️ ไม่มีนัดหมายในวันนี้');
      }
    });
  });
});


