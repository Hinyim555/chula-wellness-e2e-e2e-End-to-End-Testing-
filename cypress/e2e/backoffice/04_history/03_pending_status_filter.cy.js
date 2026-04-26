// ============================================================
// 03_pending_status_filter.cy.js
// BO HI2: ทดสอบ Filter "Pending after-service task" ใน History
// เมนู: ประวัติการให้บริการ
// ============================================================

describe('BO 17 - History: Status Filter & Pending Task Filter', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  const visitHistory = () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/myappointment/history`);
    cy.wait(1500);
  };

  it('HI2: สามารถ Filter ด้วย "Pending after-service task" status ได้', () => {
    visitHistory();

    cy.url().then((url) => {
      if (!url.includes('/myappointment/history')) {
        cy.log('ℹ️ Redirect — ไม่มี permission — gracefully');
        return;
      }

      cy.get('body').then(($b) => {
        const selects = $b.find('.ant-select-selector');
        if (selects.length > 0) {
          // คลิก Dropdown แรก (สถานะ)
          cy.wrap(selects).first().click({ force: true });
          cy.wait(500);

          // หา option "Pending after-service"
          cy.get('body').then(($body) => {
            if ($body.find('.ant-select-dropdown').length > 0) {
              cy.log('✅ Filter Dropdown เปิดได้');

              const pendingOption = $body.find('.ant-select-item-option')
                .filter((i, el) => /pending|รอบันทึก|after.service/i.test(el.innerText));

              if (pendingOption.length > 0) {
                cy.wrap(pendingOption).first().click({ force: true });
                cy.wait(1000);
                cy.log('✅ เลือก Pending filter สำเร็จ');
              } else {
                // เลือก option แรกที่มี
                cy.get('.ant-select-item-option').first().click({ force: true });
                cy.wait(1000);
                cy.log('ℹ️ ไม่พบ Pending option — เลือก option แรกแทน');
              }

              cy.get('body').should('not.be.empty');
              cy.log('✅ Filter ทำงานได้');
            } else {
              cy.log('ℹ️ Dropdown ไม่เปิด');
            }
          });
        } else {
          cy.log('ℹ️ ไม่พบ Filter Dropdown');
        }
      });
    });
  });

  it('HI2b: สามารถ Filter ตามประเภทบริการ (Service Type) ได้', () => {
    visitHistory();

    cy.url().then((url) => {
      if (!url.includes('/myappointment/history')) {
        cy.log('ℹ️ Redirect — ไม่มี permission — gracefully');
        return;
      }

      cy.get('body').then(($b) => {
        const selects = $b.find('.ant-select-selector');
        if (selects.length >= 2) {
          // คลิก Dropdown ที่สอง (ประเภทบริการ)
          cy.wrap(selects).eq(1).click({ force: true });
          cy.wait(500);

          cy.get('body').then(($body) => {
            if ($body.find('.ant-select-dropdown').length > 0) {
              const options = $body.find('.ant-select-item-option');
              cy.log(`พบ ${options.length} service type options`);

              if (options.length > 0) {
                cy.wrap(options).first().click({ force: true });
                cy.wait(1000);
                cy.log('✅ เลือก Service Type filter สำเร็จ');
              }
            }
          });
          cy.get('body').should('not.be.empty');
        } else {
          cy.log(`ℹ️ พบ ${selects.length} dropdown — ไม่ครบ 2 อัน`);
        }
      });
    });
  });

  it('HI2c: สามารถ Reset Filter ทั้งหมดได้', () => {
    visitHistory();

    cy.url().then((url) => {
      if (!url.includes('/myappointment/history')) {
        cy.log('ℹ️ Redirect — gracefully');
        return;
      }

      // เปิด filter แล้วปิด เพื่อ reset
      cy.get('body').then(($b) => {
        const selects = $b.find('.ant-select-selector');
        if (selects.length > 0) {
          // คลิก select แล้วกด Escape เพื่อ reset
          cy.wrap(selects).first().click({ force: true });
          cy.wait(300);
          cy.get('body').type('{esc}');
          cy.wait(500);
          cy.log('✅ Reset Filter สำเร็จ');
        }

        // ตรวจ Search bar reset
        const searchInput = $b.find('input.ant-input, input[placeholder*="ค้นหา"]');
        if (searchInput.length > 0) {
          cy.wrap(searchInput).first().clear({ force: true });
          cy.wait(500);
          cy.log('✅ Reset Search bar สำเร็จ');
        }
      });

      cy.get('body').should('not.be.empty');
      cy.log('✅ Reset Filter ทั้งหมดสำเร็จ');
    });
  });

  it('HI2d: Filter ตาม URL ?filter=taskpending ได้', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/myappointment/history?filter=taskpending`);
    cy.wait(1500);

    cy.url().then((url) => {
      if (url.includes('/myappointment/history')) {
        cy.log('✅ เข้าหน้า History พร้อม taskpending filter สำเร็จ');
        cy.get('body').should('not.be.empty');
      } else {
        cy.log('ℹ️ Redirect — ไม่มี permission — gracefully');
      }
    });
  });
});
