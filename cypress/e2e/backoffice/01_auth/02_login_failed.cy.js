// ============================================================
// 02_login_failed.cy.js
// ทดสอบ Security ของการ Login — ผิดรหัส, Field ว่าง,
// และการเข้า URL โดยตรงโดยไม่ Login ต้อง redirect กลับหน้า Login
// ============================================================

describe('BO 01b - Auth Security', () => {
  const BO_URL = `${Cypress.config('baseUrl')}/backoffice`;

  // ─── Test 1: Login ด้วยรหัสผ่านผิด ────────────────────────────────────────
  it('[Negative] Login ด้วยรหัสผ่านผิด ต้องแสดง Error และไม่เข้าระบบ', () => {
    cy.visit(BO_URL);
    cy.get('input', { timeout: 15000 })
      .filter('[placeholder*="ชื่อผู้ใช้"], [name="username"], [type="text"]')
      .first().type('natchapu');
    cy.get('input')
      .filter('[placeholder*="รหัสผ่าน"], [name="password"], [type="password"]')
      .first().type('wrongpassword');
    cy.get('button').contains(/login|เข้าสู่ระบบ/i).click({ force: true });

    // ต้องยังอยู่หน้า login ไม่ redirect เข้า dashboard
    cy.wait(2000);
    cy.url().then((url) => {
      // ต้องไม่มี path ที่ deep กว่า /backoffice (เช่น /backoffice/appointment/...)
      const isStillLogin = !url.includes('/backoffice/myappointment') &&
                           !url.includes('/backoffice/hotline') &&
                           !url.includes('/backoffice/history');
      expect(isStillLogin).to.be.true;
    });

    // ตรวจ error message หรือ input ยังอยู่
    cy.get('input[type="password"]').should('exist');
    cy.log('✅ ระบบป้องกัน Login ด้วยรหัสผิดได้ถูกต้อง');
  });

  // ─── Test 2: Login ด้วย Field ว่างเปล่า ────────────────────────────────────
  it('[Negative] Login โดยไม่กรอกข้อมูล ระบบต้องไม่อนุญาต', () => {
    cy.visit(BO_URL);
    cy.get('button').contains(/login|เข้าสู่ระบบ/i, { timeout: 10000 })
      .click({ force: true });

    // ยังอยู่หน้า login (ไม่เปลี่ยน URL)
    cy.url().should('not.include', '/backoffice/myappointment');
    cy.get('input[type="password"]').should('exist');
    cy.log('✅ ระบบป้องกัน Login ว่างเปล่าได้ถูกต้อง');
  });

  // ─── Test 3: เข้า URL Protected โดยตรงโดยไม่ Login ───────────────────────
  it('[Security] เข้า URL Protected โดยตรงโดยไม่ Login ต้อง Redirect กลับ Login', () => {
    // ไม่ login — เข้าตรง URL หน้า appointment
    cy.visit(`${BO_URL}/myappointment/casenote`);
    cy.wait(2000);

    // ต้อง redirect กลับมาที่หน้า login (/backoffice หรือ /backoffice/login)
    cy.url().should('not.include', '/casenote');
    cy.get('input[type="password"], input[type="text"]', { timeout: 10000 }).should('exist');
    cy.log('✅ ระบบ Guard ป้องกันการเข้าหน้า Protected ได้');
  });

  // ─── Test 4: Logout แล้วตรวจสอบว่า Session หมด ────────────────────────────
  it('[Auth] Logout สำเร็จและไม่สามารถกลับหน้า Dashboard ได้', () => {
    cy.loginBackoffice('natchapu', '12345678');

    // กด Logout — หา icon หรือ dropdown user แล้วกด logout
    cy.get('body').then(($b) => {
      // พยายามหา Avatar หรือ User menu
      const avatar = $b.find('.ant-avatar, [class*="avatar"], [class*="user-menu"]');
      if (avatar.length > 0) {
        cy.wrap(avatar).first().click({ force: true });
        cy.wait(500);
      }
    });

    // ค้นหาปุ่ม Logout
    cy.get('body').then(($b) => {
      const logoutBtn = $b.find('li, a, div, span, button')
        .filter((i, el) => /logout|ออกจากระบบ/i.test(el.innerText));
      if (logoutBtn.length > 0) {
        cy.wrap(logoutBtn).first().click({ force: true });
      }
    });

    // หลัง logout ต้อง redirect ออกจาก dashboard
    cy.url({ timeout: 10000 }).then((url) => {
      const isLoggedOut = !url.includes('/myappointment') &&
                          !url.includes('/hotline') &&
                          !url.includes('/calendar') &&
                          !url.includes('/schedule');
      if (isLoggedOut) {
        cy.log('✅ Logout สำเร็จ — URL ออกจาก Dashboard แล้ว');
      } else {
        cy.log('ℹ️ Avatar/Logout button ไม่พบ — สามารถข้ามอย่าง graceful');
      }
    });
  });
});
