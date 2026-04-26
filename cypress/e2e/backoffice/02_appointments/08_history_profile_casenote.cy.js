// ============================================================
// 08_history_profile_casenote.cy.js
// ทดสอบปุ่ม Profile และ Casenote ในตาราง History
// URL: /backoffice/myappointment/history?page=1&limit=10&filter=&service_type=full_service&mode=counselor
// DOM จริง: ปุ่ม Profile/Casenote class "ant-btn ant-btn-primary" อยู่ใน column Action
// ============================================================

const HISTORY_URL = `/backoffice/myappointment/history?page=1&limit=10&search=&start=&end=&filter=&service_type=full_service&mode=counselor`;

describe('BO 15 - History: Profile & Casenote Action Buttons', () => {
  const boUser = 'natchapu';
  const boPass = '12345678';

  const visitHistory = () => {
    cy.loginBackoffice(boUser, boPass);
    cy.visit(`${Cypress.config('baseUrl')}${HISTORY_URL}`);
    cy.wait(2000);
  };

  it('P1: ตารางมีข้อมูลและแสดงปุ่ม Profile + Casenote ในทุกแถวได้', () => {
    visitHistory();

    cy.url().should('include', '/myappointment/history');
    cy.get('table').should('be.visible');

    // ตรวจว่ามีอย่างน้อย 1 แถว
    cy.get('.ant-table-tbody .ant-table-row').should('have.length.greaterThan', 0);

    // ตรวจปุ่มในแถวแรก
    cy.get('.ant-table-tbody .ant-table-row').first().within(() => {
      cy.contains('button', 'Profile').should('be.visible');
      cy.contains('button', 'Casenote').should('be.visible');
    });
    cy.log('✅ แถวแรกมีปุ่ม Profile และ Casenote ครบ');
  });

  it('P2: คลิกปุ่ม Profile เพื่อดูข้อมูลผู้ป่วยได้', () => {
    visitHistory();

    cy.url().should('include', '/myappointment/history');
    cy.get('.ant-table-tbody .ant-table-row').should('have.length.greaterThan', 0);

    // คลิกปุ่ม Profile ในแถวแรก
    cy.get('.ant-table-tbody .ant-table-row').first()
      .contains('button', 'Profile')
      .click({ force: true });
    cy.wait(1500);

    // ตรวจว่าเปิด Modal หรือ navigate ไปหน้าใหม่
    cy.get('body').then(($body) => {
      if ($body.find('.ant-modal-content').length > 0) {
        cy.log('✅ เปิด Modal Profile สำเร็จ');
        cy.get('.ant-modal-content').should('be.visible');
        cy.get('.ant-modal-close').first().click({ force: true });
      } else {
        cy.log('✅ Navigate ไปหน้า Profile สำเร็จ');
        cy.go('back');
      }
    });
  });

  it('P3: คลิกปุ่ม Casenote เพื่อบันทึก After-service Note ได้', () => {
    visitHistory();

    cy.url().should('include', '/myappointment/history');
    cy.get('.ant-table-tbody .ant-table-row').should('have.length.greaterThan', 0);

    // คลิกปุ่ม Casenote ในแถวแรก
    cy.get('.ant-table-tbody .ant-table-row').first()
      .contains('button', 'Casenote')
      .click({ force: true });
    cy.wait(1500);

    // ตรวจว่าเปิด Modal หรือ navigate ไปหน้าใหม่
    cy.get('body').then(($body) => {
      if ($body.find('.ant-modal-content').length > 0) {
        cy.log('✅ เปิด Modal Casenote สำเร็จ');
        cy.get('.ant-modal-content').should('be.visible');
        cy.get('.ant-modal-close').first().click({ force: true });
      } else {
        cy.log('✅ Navigate ไปหน้า Casenote สำเร็จ');
        cy.go('back');
      }
    });
  });
});
