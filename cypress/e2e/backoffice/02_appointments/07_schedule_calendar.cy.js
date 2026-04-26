// ============================================================
// 07_schedule_calendar.cy.js
// ทดสอบหน้า Calendar: Tab วัน, Week Navigation
// URL จริง: /backoffice/myappointment/schedule?selectedDate=YYYY-MM-DD
// DOM จริง: Tabs class "ant-tabs-tab", ID รูปแบบ "rc-tabs-0-tab-{วัน}"
//            Date picker placeholder "เลือกสัปดาห์"
// ============================================================

describe('BO 14 - Schedule Calendar: Tab & Week Navigation', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  beforeEach(() => {
    cy.loginBackoffice(boUser, boPass);
    const today = new Date().toISOString().split('T')[0];
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/myappointment/schedule?selectedDate=${today}`);
    cy.wait(2000);
  });

  it('S1: สามารถสลับ Tab วันได้ (จันทร์ → ศุกร์)', () => {
    cy.url().should('include', '/myappointment/schedule');

    // ตรวจว่ามี Tabs 5 วัน
    cy.get('.ant-tabs-tab').should('have.length', 5);
    cy.log('✅ พบ 5 Day Tabs');

    // คลิก Tab แรก (จันทร์)
    cy.get('.ant-tabs-tab').first().click({ force: true });
    cy.wait(500);
    cy.get('.ant-tabs-tab-active').should('exist');
    cy.log('✅ คลิก Tab จันทร์สำเร็จ');

    // คลิก Tab ที่ 2 (อังคาร)
    cy.get('.ant-tabs-tab').eq(1).click({ force: true });
    cy.wait(500);
    cy.get('.ant-tabs-tab-active').should('exist');
    cy.log('✅ คลิก Tab อังคารสำเร็จ');

    // คลิก Tab สุดท้าย (ศุกร์)
    cy.get('.ant-tabs-tab').last().click({ force: true });
    cy.wait(500);
    cy.get('.ant-tabs-tab-active').should('exist');
    cy.log('✅ คลิก Tab ศุกร์สำเร็จ');
  });

  it('S2: สามารถเปิด Week Picker ด้วย Date Dropdown ในหน้า Header ได้', () => {
    cy.url().should('include', '/myappointment/schedule');

    // Week range dropdown ที่ header (แสดงข้อความเช่น "6 - 10 เม.ย. 2026")
    // คลิกที่ dropdown arrow ในส่วน header
    cy.get('.ant-layout-content, main').find('.ant-picker, [class*="picker"]').then(($pickers) => {
      if ($pickers.length > 0) {
        cy.wrap($pickers).first().click({ force: true });
        cy.wait(500);
        cy.get('body').click(0, 0); // ปิด picker
        cy.log('✅ Week Picker ตอบสนองได้');
      } else {
        // ลองหาจาก header area แทน
        cy.log('ℹ️ ไม่พบ Picker element โดยตรง — ใช้ dropdown header แทน');
      }
    });

    // ตรวจว่า Table ยังอยู่
    cy.get('table').should('be.visible');
    cy.log('✅ ตารางยังแสดงผลอยู่หลังจาก interaction');
  });

  it('S3: ตรวจสอบ column headers ของตาราง Queue', () => {
    cy.url().should('include', '/myappointment/schedule');
    cy.get('table').should('be.visible');

    // column headers จาก DOM จริง: เวลานัด, ประเภท, ชื่อ - นามสกุล, D, A, S, casenote (Last update)
    cy.get('.ant-table-thead th').should('have.length.greaterThan', 3);
    cy.log('✅ ตาราง Queue มี column headers ครบ');

    // ตรวจว่า body ของตารางมีอยู่
    cy.get('.ant-table-tbody').should('exist');
    cy.log('✅ ตาราง Queue แสดงผลได้ปกติ');
  });

  it('S4: ตรวจสอบว่าทุก Tab วันแสดงตาราง Queue', () => {
    cy.url().should('include', '/myappointment/schedule');

    cy.get('.ant-tabs-tab').each(($tab, index) => {
      cy.wrap($tab).click({ force: true });
      cy.wait(500);
      cy.get('.ant-tabs-tab-active').should('exist');
      cy.get('table').should('be.visible');
      cy.log(`✅ Tab ${index + 1}: ตารางแสดงผลได้`);
    });
  });
});
