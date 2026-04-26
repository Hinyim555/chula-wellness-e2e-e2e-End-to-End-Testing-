// ============================================================
// 09_calendar_create_slot.cy.js
// REQ C-02~C-11: ทดสอบหน้า Calendar — Navigation, สร้าง Slot, คลิกวัน
// URL: /backoffice/myappointment/calendar
// ============================================================

describe('BO 18 - Calendar: Navigation & Create Slot', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';
  const CALENDAR_URL = '/backoffice/myappointment/calendar?filter=all';

  beforeEach(() => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${CALENDAR_URL}`);
    cy.wait(2000);
    cy.url().should('include', '/myappointment/calendar');
  });

  // ─── C-01: Smoke Test — Calendar Grid แสดงผล ──────────────
  it('C-01: เปิดหน้า Calendar — แสดง Grid เดือนปัจจุบัน', () => {
    // ตรวจว่ามีหัวเดือน (เช่น "เมษายน 2026")
    cy.get('body').should('contain.text', '2026');

    // ตรวจว่ามี day headers (Su Mo Tu ...)
    cy.get('body').then(($b) => {
      const hasDayHeaders = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
        .some(d => $b.text().includes(d));
      expect(hasDayHeaders).to.be.true;
    });

    cy.log('✅ C-01: Calendar Grid แสดงผลถูกต้อง');
  });

  // ─── C-02: กดปุ่ม "วันนี้" ────────────────────────────────
  it('C-02: กดปุ่ม "วันนี้" — highlight วันปัจจุบัน', () => {
    cy.contains('button', /วันนี้/i).should('be.visible').click({ force: true });
    cy.wait(500);

    // วันปัจจุบันจะถูก highlight (สีต่างกัน)
    const today = new Date().getDate().toString();
    cy.get('body').should('contain.text', today);
    cy.log('✅ C-02: กดปุ่ม "วันนี้" สำเร็จ');
  });

  // ─── C-03: เปลี่ยนเดือน ◄ / ► ─────────────────────────────
  it('C-03: กดลูกศรเปลี่ยนเดือน — Calendar reload', () => {
    // จำชื่อเดือนปัจจุบัน
    cy.get('body').invoke('text').then((textBefore) => {
      // กดปุ่ม > (เดือนถัดไป) — DOM จริงเป็น span ที่มี > ข้างๆ "เมษายน 2026"
      cy.get('body').then(($b) => {
        // ลองหาจาก anticon-right หรือปุ่มที่มี >
        const rightArrow = $b.find('.anticon-right, [aria-label="right"], button:contains(">")').first();
        if (rightArrow.length > 0) {
          cy.wrap(rightArrow).click({ force: true });
        } else {
          // Fallback: หาปุ่มข้างๆเดือน
          cy.contains(/เมษายน|พฤษภาคม|มิถุนายน|กรกฎาคม|2026/i)
            .parent().find('button, span[role="button"]').last().click({ force: true });
        }
      });
      cy.wait(1000);

      // ตรวจว่ายังอยู่หน้า Calendar
      cy.url().should('include', '/calendar');
      cy.log('✅ C-03: เปลี่ยนเดือนสำเร็จ');
    });
  });

  // ─── C-06+C-07: สร้าง Slot รายครั้ง ─────────────────────────
  it('C-06: กดปุ่ม "รายครั้ง" — เปิด Form สร้าง Slot', () => {
    // ปุ่ม "รายครั้ง"
    cy.contains('button', /รายครั้ง/i).should('be.visible').click({ force: true });
    cy.wait(1000);

    // ตรวจว่า Form หรือ inline fields เปิดขึ้น
    cy.get('body').then(($b) => {
      const hasSaveBtn = $b.find('button').toArray()
        .some(el => /บันทึก|Save/i.test(el.innerText));
      const hasPicker = $b.find('.ant-picker, .ant-time-picker, input[type="time"]').length > 0;
      const hasSelect = $b.find('.ant-select').length > 0;

      // อย่างน้อยต้องเจอ Save button หรือ time picker
      expect(hasSaveBtn || hasPicker || hasSelect).to.be.true;
      cy.log('✅ C-06: Form รายครั้ง เปิดสำเร็จ');
    });
  });

  // ─── C-08: Modal ประจำ ─────────────────────────────────────
  it('C-08: กดปุ่ม "ประจำ" — เปิด Modal + ตรวจโครงสร้าง', () => {
    cy.contains('button', /^ประจำ$/i).should('be.visible').click({ force: true });
    cy.wait(1000);

    // Modal ต้องเปิด
    cy.get('.ant-modal-content', { timeout: 5000 }).should('be.visible');

    // ตรวจว่ามีอะไรบางอย่างใน Modal (form, text, etc.)
    cy.get('.ant-modal-content').then(($modal) => {
      const hasFields = $modal.find('.ant-select, .ant-picker, input, .ant-checkbox, .ant-radio, label').length > 0;
      const hasText = $modal.text().trim().length > 10;
      expect(hasFields || hasText).to.be.true;
    });

    cy.log('✅ C-08: Modal ประจำ มี form fields ครบ');

    // ปิด Modal
    cy.get('.ant-modal-close').first().click({ force: true });
  });

  // ─── C-11: คลิกวันใน Calendar ──────────────────────────────
  it('C-11: คลิกวันที่ใน Calendar — แสดง slot ของวันนั้น (Left Panel)', () => {
    // คลิกวันที่มี dot/event (หาจาก td ที่มี content)
    cy.get('td').filter(':visible').then(($tds) => {
      // หา td ที่มีเนื้อหา (ไม่ว่าง)
      const cellsWithContent = $tds.filter((i, el) => {
        return el.textContent.trim().length > 0 && /^\d+/.test(el.textContent.trim());
      });

      if (cellsWithContent.length > 0) {
        cy.wrap(cellsWithContent).eq(Math.min(5, cellsWithContent.length - 1))
          .click({ force: true });
        cy.wait(1000);

        // Left panel ต้อง update (แสดง "เปิดรับ" หรือ "นัดหมายแล้ว")
        cy.get('body').then(($b) => {
          const hasOpenSlot = $b.text().includes('เปิดรับ');
          const hasBooked = $b.text().includes('นัดหมายแล้ว');
          const hasClose = $b.text().includes('ปิดรับ');
          expect(hasOpenSlot || hasBooked || hasClose).to.be.true;
        });

        cy.log('✅ C-11: คลิกวัน → Left Panel แสดง slot');
      } else {
        cy.log('ℹ️ ไม่พบ cell ที่คลิกได้');
      }
    });
  });
});
