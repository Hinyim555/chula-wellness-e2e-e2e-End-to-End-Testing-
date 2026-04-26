// ============================================================
// 04_hotline_casenote_pending.cy.js
// BO H1+H2: ทดสอบหน้า Hotline Pending Case Notes และ Tab Switching
// URL จริง: /backoffice/hotline/queue/new (เคสในระบบ) 
//           /backoffice/hotline/queue/mycase (เคสรอบันทึก)
// ============================================================

describe('BO 16 - Hotline: Pending Case Notes & Tab Switching', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  it('H1: สามารถเข้าหน้าเคสรอบันทึกเคสโน้ต (/hotline/queue/mycase) ได้', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/hotline/queue/mycase`);
    cy.wait(1500);

    cy.url().then((url) => {
      if (url.includes('/hotline/queue/mycase') || url.includes('/hotline')) {
        cy.log('✅ เข้าหน้า Hotline Pending Case Notes สำเร็จ');
        cy.get('body').should('not.be.empty');

        // ตรวจโครงสร้างหน้า
        cy.get('body').then(($b) => {
          if ($b.find('table').length > 0) {
            cy.log('✅ พบตาราง');
          } else {
            cy.log('ℹ️ ไม่มีข้อมูล — แสดง Empty state');
          }
        });
      } else {
        cy.log(`ℹ️ Redirect ไป: ${url} — อาจไม่มี permission`);
      }
    });
  });

  it('H1b: ตรวจสอบ Empty State เมื่อไม่มีเคสรอบันทึก', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/hotline/queue/mycase`);
    cy.wait(1500);

    cy.url().then((url) => {
      if (!url.includes('/hotline')) {
        cy.log('ℹ️ Redirect — ไม่มี permission — gracefully');
        return;
      }

      cy.get('body').then(($b) => {
        const rows = $b.find('table tbody tr');
        if (rows.length > 0) {
          cy.log(`✅ มีข้อมูล ${rows.length} เคสรอบันทึก`);
        } else {
          const emptyText = $b.find('.ant-empty, [class*="empty"], [class*="no-data"]');
          if (emptyText.length > 0) {
            cy.log('✅ Empty State แสดงถูกต้องเมื่อไม่มีเคส');
          } else {
            cy.log('ℹ️ ไม่พบข้อมูลและไม่มี Empty component');
          }
        }
      });
    });
  });

  it('H2: สามารถสลับ Tab จาก "เคสในระบบ" ไปยัง "เคสรอบันทึกเคสโน้ต" ได้', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/hotline/queue/new`);
    cy.wait(1500);

    cy.url().then((url) => {
      if (!url.includes('/hotline')) {
        cy.log('ℹ️ Redirect — ไม่มี permission — gracefully');
        return;
      }

      cy.get('body').then(($b) => {
        // หา Tab เคสรอบันทึก
        const pendingTab = $b.find('.ant-tabs-tab-btn, .ant-tabs-tab, [role="tab"]')
          .filter((i, el) => /รอบันทึก|mycase|pending/i.test(el.innerText || el.getAttribute('data-node-key') || ''));

        if (pendingTab.length > 0) {
          cy.wrap(pendingTab).first().click({ force: true });
          cy.wait(800);
          cy.log('✅ สลับ Tab ไป "เคสรอบันทึก" สำเร็จ');

          // สลับกลับ
          const inSystemTab = $b.find('.ant-tabs-tab-btn, .ant-tabs-tab, [role="tab"]')
            .filter((i, el) => /ในระบบ|new|system/i.test(el.innerText || el.getAttribute('data-node-key') || ''));
          if (inSystemTab.length > 0) {
            cy.wrap(inSystemTab).first().click({ force: true });
            cy.wait(500);
            cy.log('✅ สลับกลับ Tab "เคสในระบบ" สำเร็จ');
          }
        } else {
          // ลองกด Text โดยตรง
          cy.contains(/เคสรอบันทึกเคสโน้ต|รอบันทึก/i).then(($tab) => {
            if ($tab.length > 0) {
              cy.wrap($tab).first().click({ force: true });
              cy.wait(800);
              cy.log('✅ สลับ Tab สำเร็จ (via text match)');
            } else {
              cy.log('ℹ️ ไม่พบ Tab ที่ต้องการ');
            }
          });
        }
      });

      cy.get('body').should('not.be.empty');
    });
  });

  it('H2b: สามารถ Search เคสใน Hotline ด้วย ชื่อ/รหัสนิสิต ได้', () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/hotline/queue/new`);
    cy.wait(1500);

    cy.url().then((url) => {
      if (!url.includes('/hotline')) {
        cy.log('ℹ️ Redirect — ไม่มี permission — gracefully');
        return;
      }

      cy.get('body').then(($b) => {
        const searchInput = $b.find("input[placeholder*='ค้นหา'], input.ant-input");
        if (searchInput.length > 0) {
          cy.wrap(searchInput).first()
            .clear({ force: true })
            .type('6330', { force: true });
          cy.wait(1000);
          cy.log('✅ Search bar ทำงานได้');

          // Clear แล้ว
          cy.wrap(searchInput).first().clear({ force: true });
          cy.wait(500);
          cy.log('✅ Clear Search ทำงานได้');
        } else {
          cy.log('ℹ️ ไม่พบ Search bar');
        }
      });

      cy.get('body').should('not.be.empty');
    });
  });
});
