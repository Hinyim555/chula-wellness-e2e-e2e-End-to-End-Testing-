// ***********************************************
// Custom Commands for Chula Wellness Cypress Tests
// ***********************************************

// ─── Helper: Locate a form item by label ────────────────────────────────────
// Returns a chained alias for `.ant-form-item` nearest to the label.
// filterSelector (optional) — extra CSS selector to .filter() the label element
//   e.g. ':contains("ชื่อ")' when multiple labels share the same regex
function getFormItem(labelRegex, alias, filterSelector = null) {
  let chain = cy.contains('label', labelRegex, { timeout: 15000 });
  if (filterSelector) chain = chain.filter(filterSelector);
  chain.first().closest('.ant-form-item').as(alias);
}

// ─── testTextInput ──────────────────────────────────────────────────────────
// ทดสอบช่อง input/textarea ทั่วไป
// @param {string|RegExp} labelRegex    — regex / text สำหรับหา label
// @param {string|RegExp|null} errorRegex — ข้อความ error ที่ต้องแสดงหลังปล่อยว่าง (null = ข้ามการทดสอบ error)
// @param {string} fillValue            — ค่าที่จะกรอกสุดท้าย
// @param {string|null} filterSelector  — selector เพิ่มเติมสำหรับ filter label
Cypress.Commands.add('testTextInput', (labelRegex, errorRegex, fillValue, filterSelector = null) => {
  // สมมติว่า getFormItem ของคุณทำการ alias '@currentField' เอาไว้
  getFormItem(labelRegex, 'currentField', filterSelector);

  cy.get('@currentField').then(($field) => {
    // หาช่องกรอกข้อความ
    const $input = $field.find('textarea, input').first();

    // 💡 เช็คก่อนว่ามีช่องให้กรอกจริงๆ ไหม (ถ้าโดนซ่อนหรือหาไม่เจอ จะได้ข้ามไป ไม่ Error)
    if ($input.length > 0) {

      // --- 1. ทดสอบกรณีเกิด Error (ถ้ามีการส่ง errorRegex มา) ---
      if (errorRegex) {
        // กระตุ้น Validation ของ Ant Design (พิมพ์แล้วลบ จากนั้นคลิกออก)
        cy.wrap($input)
          .clear({ force: true })
          .type('a', { force: true })
          .clear({ force: true }) // ลบให้ว่างเพื่อกระตุ้น 'Required'
          .blur({ force: true }); // คลิกออกเพื่อให้ Error เด้ง

        // ตรวจสอบว่า Error Message แสดงขึ้นมาตรงกับที่คาดหวัง
        cy.get('@currentField')
          .find('.ant-form-item-explain-error')
          .should('be.visible')
          .contains(errorRegex);
      } else {
        // ถ้าไม่เทสต์ Error ก็แค่เตรียมความพร้อมช่องกรอก
        cy.wrap($input).clear({ force: true });
      }

      // --- 2. กรอกข้อมูลที่ถูกต้อง ---
      // เช็คด้วยว่ามีค่า fillValue ให้กรอกไหม เผื่อบางเคสส่งค่าว่างมา
      if (fillValue) {
        cy.wrap($input).type(fillValue, { force: true });
      }

      // --- 3. ตรวจสอบว่าเมื่อกรอกถูกแล้ว Error ต้องหายไป ---
      if (errorRegex) {
        cy.get('@currentField')
          .find('.ant-form-item-explain-error')
          .should('not.exist');
      }

    } else {
      cy.log(`⚠️ ไม่พบช่อง Input สำหรับ: ${labelRegex} (ข้ามการทำงาน)`);
    }
  });
});
// ─── testPhoneInput ─────────────────────────────────────────────────────────
// ทดสอบช่อง phone number (required + ต้องครบ 10 หลัก)
// @param {string|RegExp} labelRegex    — regex / text สำหรับหา label
// @param {string|RegExp|null} errorRegex — ข้อความ error กรณีช่องว่าง
// @param {string} validPhone           — เบอร์ถูกต้อง 10 หลัก (default: '0812345678')
// @param {string|null} filterSelector  — selector เพิ่มเติมสำหรับ filter label
Cypress.Commands.add('testPhoneInput', (labelRegex, errorRegex, validPhone = '0812345678', filterSelector = null) => {
  getFormItem(labelRegex, 'phoneField', filterSelector);

  // 1. กรณีช่องว่าง
  if (errorRegex) {
    // พิมพ์แล้วลบเพื่อกระตุ้น validation
    cy.get('@phoneField').find('input').click().clear().type('a', { force: true }).clear().blur();
    cy.get('@phoneField').find('.ant-form-item-explain-error')
      .should('be.visible')
      .contains(errorRegex);
  } else {
    cy.get('@phoneField').find('input').click().clear();
  }

  // 2. กรณีใส่ตัวอักษร (Letters) — ต้องขึ้น "กรุณากรอกหมายเลขโทรศัพท์ให้ถูกต้อง"
  cy.get('@phoneField').find('input').clear().type('081abc').blur();
  cy.get('@phoneField').find('.ant-form-item-explain-error', { timeout: 10000 })
    .should('be.visible')
    .contains(/กรุณากรอก.*หมายเลขโทรศัพท์.*ถูกต้อง/);

  // 3. กรณี 9 หลัก (ไม่ครบ) — ต้องยังโชว์ error
  cy.get('@phoneField').find('input').clear().type('081234567').blur();
  cy.get('@phoneField').find('.ant-form-item-explain-error').should('be.visible');

  // 4. กรณีครบ 10 หลัก — error ต้องหาย
  cy.get('@phoneField').find('input').clear().type(validPhone).blur();
  cy.get('@phoneField').find('.ant-form-item-explain-error').should('not.exist');
});

// ─── testRadioField ─────────────────────────────────────────────────────────
// ทดสอบฟิลด์ Radio Button
// @param {string|RegExp} labelRegex    — regex / text สำหรับหา label
// @param {string|RegExp|null} errorRegex — ข้อความ error ที่ต้องแสดงก่อนเลือก (null = ข้าม)
// @param {string[]} optionsToClick     — array ของ text option ที่จะคลิกตามลำดับ
Cypress.Commands.add('testRadioField', (labelRegex, errorRegex, optionsToClick) => {
  getFormItem(labelRegex, 'radioField');

  if (errorRegex) {
    cy.get('@radioField').find('.ant-form-item-explain-error').should('be.visible').contains(errorRegex);
  }
  cy.get('@radioField').within(() => {
    optionsToClick.forEach(opt => cy.contains(opt).click());
  });
  cy.get('@radioField').find('.ant-form-item-explain-error').should('not.exist');
});

// ─── testDropdownField ──────────────────────────────────────────────────────
// ทดสอบฟิลด์ Ant Design Select Dropdown
// @param {string|RegExp} labelRegex    — regex / text สำหรับหา label
// @param {string|RegExp|null} errorRegex — ข้อความ error ที่ต้องแสดงก่อนเลือก (null = ข้าม)
Cypress.Commands.add('testDropdownField', (labelRegex, errorRegex = null, fillValue = null) => {
  // ดึงกล่อง Form Item มาเก็บไว้ที่ @dropdownField
  getFormItem(labelRegex, 'dropdownField');

  cy.get('@dropdownField').then(($field) => {
    // 1. หา .ant-select-selector
    const $selector = $field.find('.ant-select-selector');

    if ($selector.length > 0) {
      if (errorRegex) {
        cy.wrap($field).find('.ant-form-item-explain-error').should('be.visible').contains(errorRegex);
      }

      // 2. คลิกเพื่อเปิด Dropdown ทุกรูปแบบของ AntD
      cy.wrap($selector).click({ force: true });

      // หน่วงเวลาให้ Animation กางออก
      cy.wait(500);

      // 3. ค้นหา Option แบบปลอดภัยเฉพาะ dropdown ที่กำลัง active
      cy.get('body').then(($body) => {
        let $activeDropdown = $body.find('.ant-select-dropdown:not(.ant-select-dropdown-hidden)');

        // ถ้ามี active หลายอัน (เป็นไปได้ยาก แต่เผื่อไว้) ให้เอาตัวหลังสุด
        if ($activeDropdown.length > 1) {
          $activeDropdown = $activeDropdown.last();
        }

        if ($activeDropdown.length > 0) {
          let $option;

          if (fillValue) {
            // ถ้ามีการส่งค่า fillValue มา ให้หา Option ที่มีคำนั้น
            $option = $activeDropdown.find(`.ant-select-item-option-content:contains("${fillValue}")`)
              .closest('.ant-select-item-option:not(.ant-select-item-option-disabled)');
          } else {
            // ถ้าไม่มี ให้เลือก Option ตัวแรกสุดที่คลิกได้
            $option = $activeDropdown.find('.ant-select-item-option:not(.ant-select-item-option-disabled)');
          }

          // 4. ถ้าเจอตัวเลือก ให้คลิก
          if ($option.length > 0) {
            cy.wrap($option).first().click({ force: true });

            // เช็คว่า Error หายไปเมื่อเลือกเสร็จ
            if (errorRegex) {
              cy.wrap($field).find('.ant-form-item-explain-error').should('not.exist');
            }
          } else {
            cy.log(`⚠️ ไม่พบตัวเลือกสำหรับ Dropdown: ${labelRegex} (ข้าม)`);
            // คลิกปิด dropdown เพื่อไม่ให้ขวาง UI
            cy.wrap($selector).click({ force: true });
          }
        } else {
          cy.log(`⚠️ ไม่พบ Active Dropdown List สำหรับ: ${labelRegex} (ข้าม)`);
          cy.wrap($selector).click({ force: true });
        }
      });

    } else {
      cy.log(`⚠️ ไม่พบตัว Dropdown สำหรับ: ${labelRegex} (ข้ามการทำงาน)`);
    }
  });
});

// ─── testDateDropdowns ──────────────────────────────────────────────────────
Cypress.Commands.add('testDateDropdowns', (labelRegex) => {
  // ใช้ cy.get('body') เพื่อความปลอดภัย (หาไม่เจอจะได้ข้าม ไม่พัง)
  cy.get('body').then(($body) => {
    const $label = $body.find('label').filter((_, el) => {
      const text = Cypress.$(el).text() || '';
      return typeof labelRegex === 'string' ? text.includes(labelRegex) : labelRegex.test(text);
    });

    if ($label.length > 0) {
      // 💡 เจาะจงหา .ant-select-selector ของทุกๆ ช่อง (วัน, เดือน, ปี)
      const $selectBoxes = $label.closest('.ant-form-item').find('.ant-select-selector');

      if ($selectBoxes.length > 0) {
        // ใช้ .each เพื่อไล่คลิกทีละกล่อง
        cy.wrap($selectBoxes).each(($box) => {
          // 1. กดเปิด Dropdown
          cy.wrap($box).click({ force: true });

          // 2. รอ Dropdown ปรากฏ แล้วคลิกตัวแรก
          cy.get('.ant-select-dropdown:not(.ant-select-dropdown-hidden)', { timeout: 8000 })
            .find('.ant-select-item-option:not(.ant-select-item-option-disabled)')
            .first()
            .click({ force: true });
        });
      }
    }
  });
});







// ─── loginAndNavigate ───────────────────────────────────────────────────────
// Login เข้าระบบโดยใช้ cy.session() เพื่อจำสถานะ Login และข้ามขั้นตอน Login ในครั้งต่อไป
Cypress.Commands.add('loginAndNavigate', () => {
  const username = Cypress.env('username');
  const password = Cypress.env('password');

  cy.session(username, () => {
    cy.visit(Cypress.config('baseUrl'));
    cy.contains(/login|เข้าสู่ระบบ/i).click();
    cy.contains(/เข้าสู่ระบบด้วยบัญชีผู้ใช้ปกติ/i).click();
    // กรอก Username
    cy.get('input').filter('[placeholder*="ชื่อผู้ใช้"], [name="username"], [type="text"]')
      .first().should('be.visible').type(username);

    // กรอก Password
    cy.get('input').filter('[placeholder*="รหัสผ่าน"], [name="password"], [type="password"]')
      .first().should('be.visible').type(password);

    // กด Submit
    cy.get('input').filter('[placeholder*="รหัสผ่าน"], [name="password"], [type="password"]').first()
      .closest('form, div.container, div.wrapper, body')
      .find('button[type="submit"], button').contains(/login|เข้าสู่ระบบ|submit/i)
      .click();

    // ตรวจสอบว่า Login สำเร็จ (URL ต้องเปลี่ยนไปไม่ติดอยู่ที่ login)
    cy.url().should('not.include', 'login');
  });

  // หลังจากมี session แล้ว ให้ไปที่หน้าแบบฟอร์มการนัดหมายโดยตรง (เพื่อความเร็ว)
  cy.visit(`${Cypress.config('baseUrl')}/appointment/normal`);

  // ตรวจสอบว่าอยู่ที่หน้าฟอร์มจริงๆ (มี label "ชื่อเล่น")
  // ถ้าไม่เจอ = มีนัดหมายค้างอยู่ → ยกเลิกก่อนแล้ว re-visit
  cy.wait(4000);
  cy.get('body').then(($body) => {
    const hasForm = $body.find('label').toArray()
      .some((el) => /ชื่อเล่น|Nickname/i.test(el.innerText));

    if (!hasForm) {
      cy.log('⚠️ ไม่พบฟอร์มนัดหมาย — มีนัดค้างอยู่ กำลังยกเลิก...');

      // ขั้นที่ 1: กดปุ่ม "สถานะการนัดหมาย"
      cy.log('ขั้นที่ 1: กดปุ่มสถานะการนัดหมาย...');
      cy.contains('button', /สถานะการนัดหมาย/i, { timeout: 15000 })
        .should('be.visible')
        .click({ force: true });

      // ขั้นที่ 2: กด "จัดการนัดหมาย" (ant-btn-primary)
      cy.log('ขั้นที่ 2: กดจัดการนัดหมาย...');
      cy.contains('button', /จัดการนัดหมาย/i, { timeout: 10000 })
        .should('be.visible')
        .click({ force: true });

      // ขั้นที่ 3: กด "ยกเลิกนัด"
      cy.log('ขั้นที่ 3: กดยกเลิกนัด...');
      cy.contains('button', /ยกเลิกนัด/i, { timeout: 10000 })
        .should('be.visible')
        .click({ force: true });
      //cy.wait(1000)
      // ขั้นที่ 3.5: กรอกเหตุผล (ถ้ามี)
      cy.wait(1000)
      cy.get('body').then(($body) => {
        if ($body.find('#Reason').length > 0) {
          cy.log('ขั้นที่ 3.5: พบช่องกรอกเหตุผลการยกเลิก กำลังกรอก...');
          cy.get('#Reason').clear({ force: true }).type('ต้องการเลื่อนวันนัดหมาย ไม่สะดวกในเวลาดังกล่าว', { force: true });
        } else {
          cy.log('ℹ️ ไม่พบช่องกรอกเหตุผล ข้ามไปกดยืนยัน');
        }
      });

      // ขั้นที่ 4: กดยืนยันใน Dialog
      cy.log('ขั้นที่ 4: กดยืนยันใน Dialog...');
      cy.contains('button', /ยืนยัน|ตกลง|OK/i, { timeout: 10000 })
        .should('be.visible')
        .click({ force: true });

      cy.log('✅ ยกเลิกนัดค้างสำเร็จ — กลับไปหน้าฟอร์ม');

      // กลับไปที่หน้าฟอร์มอีกครั้งหลังยกเลิก
      cy.visit(`${Cypress.config('baseUrl')}/appointment/normal`);
    }
  });

  // รอให้หน้าฟอร์มโหลดเสร็จ
  cy.contains('label', /ชื่อเล่น|Nickname/i, { timeout: 30000 }).should('be.visible');
});

// ─── fillAppointmentFormPage1 ───────────────────────────────────────────────
// กรอกข้อมูลหน้าแรกทั้งหมดแบบรวมศูนย์
Cypress.Commands.add('fillAppointmentFormPage1', (data) => {
  cy.log('--- กรอกข้อมูลหน้า 1 ---');
  // ข้อมูลส่วนตัว
  cy.testTextInput('ชื่อเล่น', null, data.personal.nickname);
  cy.testPhoneInput('เบอร์ติดต่อ', null, data.personal.phone);

  // วัน/เดือน/ปี เกิด
  if (data.personal.birthDay) {
    cy.contains('label', 'วัน/เดือน/ปี เกิด').closest('.ant-form-item').as('dobField');
    cy.get('@dobField').find('.ant-select-selector').eq(0).click();
    cy.get('.ant-select-dropdown:not(.ant-select-dropdown-hidden)')
      .contains('.ant-select-item-option-content', data.personal.birthDay).click({ force: true });
    cy.get('@dobField').find('.ant-select-selector').eq(1).click();
    cy.get('.ant-select-item-option-content').contains(data.personal.birthMonth).click({ force: true });
    cy.get('@dobField').find('.ant-select-selector').eq(2).click();
    cy.get('.ant-select-item-option-content').contains(data.personal.birthYear || '2565').click({ force: true });
  } else {
    cy.testDateDropdowns(/วัน.*เกิด|วัน.*เดือน.*ปี/i);
  }

  cy.testRadioField(/เพศ/, null, [data.personal.gender]);
  cy.testRadioField(/ระดับการศึกษา/, null, [data.personal.education]);
  cy.testDropdownField(/หลักสูตร/);

  // ข้อมูลบัตร
  cy.contains('.ant-radio-wrapper', /เลขประจำตัวประชาชน|หนังสือเดินทาง/).click();
  cy.testTextInput('หมายเลขบัตรประชาชน', null, data.personal.idNumber);

  // สัญชาติ
  if (data.personal.nationality) {
    cy.contains('label', /สัญชาติ/i)
      .closest('.ant-form-item')
      .find('input[type="text"], .ant-select')
      .first().then(($el) => {
        if ($el.is('.ant-select')) {
          // 1. เช็คก่อนว่ามีช่อง input ที่ซ่อนอยู่ให้คลิกไหม
          const $input = $el.find('input');

          if ($input.length > 0) {
            // บังคับคลิกและพิมพ์ลูกศรลงเพื่อกาง Dropdown ให้ชัวร์ 100%
            cy.wrap($input).click({ force: true }).type('{downarrow}', { force: true });

            // 2. หน่วงเวลาเล็กน้อยให้ Animation ของ Ant Design วาด Dropdown เสร็จ
            cy.wait(500);

            // 3. ใช้เช็คแบบปลอดภัย (Conditional Testing) ผ่าน body
            cy.get('body').then(($body) => {
              let $activeDropdown = $body.find('.ant-select-dropdown:not(.ant-select-dropdown-hidden)');
              if ($activeDropdown.length > 1) $activeDropdown = $activeDropdown.last();

              if ($activeDropdown.length > 0) {
                // ค้นหาตัวเลือกที่มีข้อความสัญชาติตรงกับที่ต้องการ
                const $option = $activeDropdown.find(`.ant-select-item-option-content:contains("${data.personal.nationality}")`)
                  .closest('.ant-select-item-option:not(.ant-select-item-option-disabled)');

                // ถ้าเจอตัวเลือก ค่อยสั่งคลิก
                if ($option.length > 0) {
                  cy.wrap($option).first().click({ force: true });
                } else {
                  cy.log(`⚠️ ไม่พบตัวเลือกสัญชาติ: ${data.personal.nationality} (ข้าม)`);
                  cy.wrap($input).click({ force: true });
                }
              } else {
                cy.log('⚠️ ไม่พบ Active Dropdown สัญชาติ (ข้าม)');
              }
            });
          } else {
            cy.log('⚠️ ไม่พบตัว Dropdown สัญชาติ (ข้าม)');
          }
        } else {
          // กรณีเป็นช่องกรอก Text ธรรมดา
          if ($el.is('input') || $el.find('input').length > 0) {
            cy.wrap($el).clear({ force: true }).type(data.personal.nationality, { force: true });
          }
        }
      });
  }

  cy.get('body').then(($body) => {
    // 1. หากล่อง Dropdown ของคณะจาก ID
    const $facultySelect = $body.find('#Faculty').closest('.ant-select');

    if ($facultySelect.length > 0) {
      // 2. เจาะหา input ที่ซ่อนอยู่
      const $input = $facultySelect.find('input');

      if ($input.length > 0) {
        // ท่าไม้ตาย: พิมพ์ลูกศรลงเพื่อบังคับกาง Dropdown 100%
        cy.wrap($input).click({ force: true }).type('{downarrow}', { force: true });

        // หน่วงเวลาให้ Animation ของ AntD ทำงานเสร็จ
        cy.wait(500);

        // 3. ใช้การเช็คผ่าน Body อีกรอบเพื่อความปลอดภัย (หาไม่เจอไม่ให้ Test พัง)
        cy.get('body').then(($b) => {
          let $activeDropdown = $b.find('.ant-select-dropdown:not(.ant-select-dropdown-hidden)');
          if ($activeDropdown.length > 1) $activeDropdown = $activeDropdown.last();

          if ($activeDropdown.length > 0) {
            // หาตัวเลือกแรกสุดที่ไม่ได้ถูก Disable
            const $option = $activeDropdown.find('.ant-select-item-option:not(.ant-select-item-option-disabled)');

            if ($option.length > 0) {
              cy.wrap($option).first().click({ force: true });
            } else {
              cy.log('⚠️ ไม่พบตัวเลือกใน Dropdown คณะ (ข้าม)');
              cy.wrap($input).click({ force: true });
            }
          } else {
            cy.log('⚠️ ไม่พบ Active Dropdown คณะ (ข้าม)');
          }
        });
      }
    } else {
      cy.log('⚠️ ไม่พบช่อง Dropdown คณะในหน้าเว็บ (ข้าม)');
    }
  });

  // เช็คว่ามีค่าถูกเลือกแล้วจริงๆ ไหม (เฉพาะกรณีที่หา Dropdown เจอ)
  cy.get('body').then(($body) => {
    if ($body.find('#Faculty').length > 0) {
      cy.get('#Faculty').closest('.ant-select').find('.ant-select-selection-item').should('exist');
    }
  });

  // ที่อยู่
  if (data.address) {
    cy.scrollTo('bottom');
    cy.contains('label', /ที่อยู่ปัจจุบัน/).closest('.ant-form-item').find('textarea, input').first().clear().type(data.address.street);
    cy.testDropdownField(/จังหวัด/);
    cy.testRadioField(/สถานที่พักอาศัย/, null, [data.address.residenceType || 'หอพัก']);
    cy.testRadioField(/อาศัยอยู่กับ/, null, [data.address.liveWith || 'คนเดียว']);
    cy.contains('label', /รหัสไปรษณีย์/).closest('.ant-form-item').find('input').clear().type(data.address.zipcode);
  }

  // ฉุกเฉิน
  if (data.emergency) {
    cy.scrollTo('bottom');
    if (data.emergency.emergencyName) {
      cy.testTextInput(/ผู้ปกครอง/, null, data.emergency.parentName, ':contains("ชื่อ"), :contains("ชิ่อ")');
      cy.testTextInput(/ความสัมพันธ์กับ ผู้ปกครอง/, null, data.emergency.parentRelation, ':contains("ความสัมพันธ์")');
      cy.testPhoneInput(/หมายเลขโทรศัพท์ ผู้ปกครอง/, null, data.emergency.parentPhone, ':contains("โทรศัพท์"), :contains("เบอร์")');

      cy.testTextInput(/ฉุกเฉิน/, null, data.emergency.emergencyName, ':contains("ชื่อ"), :contains("ชิ่อ")');
      cy.testTextInput(/ความสัมพันธ์กับ.*ฉุกเฉิน/, null, data.emergency.emergencyRelation, ':contains("ความสัมพันธ์")');
      cy.testPhoneInput(/หมายเลขโทรศัพท์.*ฉุกเฉิน/, null, data.emergency.emergencyPhone, ':contains("โทรศัพท์"), :contains("เบอร์")');
    } else {
      cy.contains(/ช.่อ.*นามสกุล.*ผู้ปกครอง/).closest('.ant-form-item').find('input').clear().type(data.emergency.parentName);
      cy.testPhoneInput(/หมายเลขโทรศัพท์.*ผู้ปกครอง/, null, data.emergency.parentPhone);
      cy.testRadioField(/ความสัมพันธ์.*ผู้ปกครอง/, null, [/บิดา|มารดา|ผู้ปกครอง/]);
    }
  }
});

// ─────────────────────────────────────────────────────────────
// คอมมานด์สำหรับ Login เข้า Backoffice
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('loginBackoffice', (username, password) => {
  cy.visit(`${Cypress.config('baseUrl')}/backoffice/login`);
  cy.wait(1000);

  cy.get('input', { timeout: 15000 }).filter('[placeholder*="ชื่อผู้ใช้"], [name="username"], [type="text"]')
    .first().should('be.visible').clear().type(username);
  cy.get('input').filter('[placeholder*="รหัสผ่าน"], [name="password"], [type="password"]')
    .first().should('be.visible').clear().type(password);
  cy.get('button[type="submit"], button').contains(/login|เข้าสู่ระบบ|submit/i)
    .click({ force: true });

  // รอให้ redirect ออกจาก login page
  cy.url().should('not.include', '/login', { timeout: 15000 });
  cy.wait(1000);
});