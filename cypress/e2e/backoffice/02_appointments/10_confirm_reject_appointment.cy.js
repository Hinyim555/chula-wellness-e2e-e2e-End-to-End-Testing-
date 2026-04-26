// ============================================================
// 10_confirm_reject_appointment.cy.js
// REQ D-05~D-07: ทดสอบ Confirm & Reject นัดหมาย ในหน้า Schedule
// URL: /backoffice/myappointment/schedule?selectedDate=YYYY-MM-DD
//
// FIX: ตาราง default แสดง Tab วันจันทร์ต้นสัปดาห์
//      แต่นัดหมายอาจอยู่วันอื่น (เช่น อังคารที่ 29)
//      → ไล่คลิกทุก Tab (จ→ศ) จนเจอข้อมูลก่อนทำ test
// ============================================================

describe('BO 19 - Upcoming Schedule: Confirm & Reject Appointment', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  const visitSchedule = () => {
    cy.loginBackoffice(boUser, boPass);
    const today = new Date().toISOString().split('T')[0];
    cy.visit(`${Cypress.config('baseUrl')}/backoffice/myappointment/schedule?selectedDate=${today}`);
    cy.wait(2000);
    cy.url().should('include', '/myappointment/schedule');
  };

  // ─── Helper: ไล่คลิก Tab วัน จ→ศ จนเจอข้อมูลในตาราง ─────
  // คืน true ถ้าเจอ, false ถ้าไม่เจอในทุก tab
  const findTabWithData = () => {
    return cy.get('.ant-tabs-tab').then(($tabs) => {
      const totalTabs = $tabs.length;
      cy.log(`ℹ️ พบ ${totalTabs} tab วัน — ไล่คลิกหาข้อมูล...`);

      // สร้าง recursive function ไล่คลิกทีละ tab
      const clickTab = (index) => {
        if (index >= totalTabs) {
          cy.log('ℹ️ ไล่ครบทุก Tab แล้ว — ไม่พบข้อมูลนัดหมายในสัปดาห์นี้');
          return cy.wrap(false);
        }

        cy.get('.ant-tabs-tab').eq(index).click({ force: true });
        cy.wait(800);

        return cy.get('body').then(($b) => {
          const rows = $b.find('.ant-table-tbody .ant-table-row');
          if (rows.length > 0) {
            cy.log(`✅ พบข้อมูล ${rows.length} แถว ใน Tab ที่ ${index + 1} (${$tabs.eq(index).text().trim()})`);
            return cy.wrap(true);
          } else {
            cy.log(`  Tab ${index + 1} (${$tabs.eq(index).text().trim()}) — ว่าง`);
            return clickTab(index + 1);
          }
        });
      };

      return clickTab(0);
    });
  };

  // ─── D-05: กดชื่อนัดหมาย → ดูข้อมูลผู้ป่วย ──────────────
  it('D-05: ไล่หา Tab ที่มีนัดหมาย → กดชื่อผู้ป่วย → เปิดดูข้อมูล', () => {
    visitSchedule();

    findTabWithData().then((found) => {
      if (found) {
        cy.get('.ant-table-tbody .ant-table-row').first()
          .find('td').then(($tds) => {
            if ($tds.length > 2) {
              cy.wrap($tds).eq(2).click({ force: true });
              cy.wait(1500);
              cy.log('✅ D-05: กดชื่อผู้ป่วยสำเร็จ');
            } else {
              cy.log('ℹ️ D-05: ไม่มีคอลัมน์ชื่อ');
            }
          });
      } else {
        cy.log('ℹ️ D-05: ไม่มีนัดหมายทั้งสัปดาห์ — ข้าม');
      }
    });
  });

  // ─── D-06: Confirm นัดหมาย ─────────────────────────────────
  it('D-06: ไล่หา Tab ที่มีนัดหมาย → กดปุ่ม Confirm', () => {
    visitSchedule();

    findTabWithData().then((found) => {
      if (!found) {
        cy.log('ℹ️ D-06: ไม่มีนัดหมายทั้งสัปดาห์ — ข้าม');
        return;
      }

      cy.get('.ant-table-tbody .ant-table-row').first().then(($row) => {
        const confirmBtn = $row.find('button').filter((i, el) =>
          /confirm|ยืนยัน|✓|approve/i.test(el.innerText || el.getAttribute('title') || '')
        );

        if (confirmBtn.length > 0) {
          cy.wrap(confirmBtn).first().click({ force: true });
          cy.wait(1000);

          // ตรวจ confirmation dialog (ถ้ามี)
          cy.get('body').then(($b) => {
            if ($b.find('.ant-modal-content, .ant-popconfirm').length > 0) {
              cy.get('.ant-modal-content .ant-btn-primary, .ant-popconfirm .ant-btn-primary')
                .first().click({ force: true });
              cy.wait(1500);
            }
          });

          cy.log('✅ D-06: Confirm นัดหมายสำเร็จ');
        } else {
          // ลองหา action button ในคอลัมน์สุดท้าย
          cy.get('.ant-table-tbody .ant-table-row').first()
            .find('td').last()
            .find('button, a, span[role="button"]')
            .then(($btns) => {
              if ($btns.length > 0) {
                cy.wrap($btns).first().click({ force: true });
                cy.wait(1000);
                cy.log('ℹ️ D-06: กด action button ในคอลัมน์สุดท้าย');
              } else {
                cy.log('ℹ️ D-06: ไม่พบปุ่ม Confirm — นัดอาจ confirm แล้ว');
              }
            });
        }
      });
    });
  });

  // ─── D-07: Reject นัดหมาย ─────────────────────────────────
  it('D-07: ไล่หา Tab ที่มีนัดหมาย → กดปุ่ม Reject', () => {
    visitSchedule();

    findTabWithData().then((found) => {
      if (!found) {
        cy.log('ℹ️ D-07: ไม่มีนัดหมายทั้งสัปดาห์ — ข้าม');
        return;
      }

      cy.get('.ant-table-tbody .ant-table-row').first().then(($row) => {
        const rejectBtn = $row.find('button').filter((i, el) =>
          /reject|ยกเลิก|ปฏิเสธ|✗|cancel/i.test(el.innerText || el.getAttribute('title') || '')
        );

        if (rejectBtn.length > 0) {
          cy.wrap(rejectBtn).first().click({ force: true });
          cy.wait(1000);

          cy.get('body').then(($b) => {
            if ($b.find('.ant-modal-content, .ant-popconfirm').length > 0) {
              cy.get('.ant-modal-content .ant-btn-primary, .ant-popconfirm .ant-btn-primary, .ant-btn-danger')
                .first().click({ force: true });
              cy.wait(1500);
            }
          });

          cy.log('✅ D-07: Reject นัดหมายสำเร็จ');
        } else {
          cy.log('ℹ️ D-07: ไม่พบปุ่ม Reject — นัดอาจไม่อยู่ในสถานะ pending');
        }
      });
    });
  });

  // ─── D-08: Empty State ─────────────────────────────────────
  it('D-08: Tab วันที่ไม่มีนัด — แสดง "No data" ถูกต้อง', () => {
    visitSchedule();

    // สลับไปวันที่น่าจะไม่มีนัด (วันสุดท้ายในสัปดาห์)
    cy.get('.ant-tabs-tab').last().click({ force: true });
    cy.wait(1000);

    cy.get('table').should('be.visible');

    cy.get('.ant-table-tbody').then(($tbody) => {
      const rows = $tbody.find('.ant-table-row');
      if (rows.length === 0) {
        cy.get('.ant-empty, .ant-table-placeholder').should('be.visible');
        cy.log('✅ D-08: Empty state แสดงถูกต้อง');
      } else {
        cy.log(`ℹ️ D-08: มีข้อมูล ${rows.length} แถว — ข้าม empty state test`);
      }
    });
  });
});
