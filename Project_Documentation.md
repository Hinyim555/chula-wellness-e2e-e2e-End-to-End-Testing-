# เอกสารสรุปโครงสร้างและการทดสอบระบบ (Automated E2E Testing Documentation)
**โครงการ**: Chula Wellness Web Application & Backoffice
**เครื่องมือทดสอบ**: Cypress (v14+)

## 1. ภาพรวมของโครงการ (Project Overview)
โครงการนี้คือโปรเจกต์การทำออโตเมชันเทสต์ (Automated End-to-End Testing) สำหรับระบบ **Chula Wellness** ซึ่งประกอบด้วยสองส่วนหลักคือ 
1. **Student Portal (หน้าเว็บไซต์สำหรับนิสิต)** 
2. **Backoffice Portal (ระบบจัดการหลังบ้านสำหรับแอดมินหรือบุคลากร)**

โครงการนี้พัฒนาด้วยเฟรมเวิร์กทดสอบ **Cypress** บนภาษา JavaScript โดยมีจุดประสงค์เพื่อให้มั่นใจในการทำงานที่ถูกต้องของระบบในแง่มุมของการปฏิสัมพันธ์กับผู้ใช้งานจริง (UI Interactions) ทั้งในขั้นตอนของการกรอกฟอร์มนัดหมาย แบบประเมินสุขภาพจิต และการจัดการเคสต่างๆ ของฝั่งแอดมินหลังบ้าน

---

## 2. โครงสร้างของ Project (Project Architecture)
มีการวางโครงสร้างเพื่อง่ายต่อการดูแลรักษา (Maintainability) โดยแบ่งโฟลเดอร์ตามโมดูลการทำงานและกลุ่มผู้ใช้งานเป้าหมาย:

```text
Project Root/
 ┣ 📂 cypress/
 ┃ ┣ 📂 e2e/                     # โฟลเดอร์หลักสำหรับเก็บไฟล์ Test Scripts (แบ่งย่อย 2 ส่วนหลัก)
 ┃ ┃ ┣ 📂 student/               # [ส่วนของนิสิต]
 ┃ ┃ ┗ 📂 backoffice/            # [ส่วนของระบบหลังบ้าน]
 ┃ ┣ 📂 support/
 ┃ ┃ ┣ 📜 commands.js            # [Custom Commands] รวมคำสั่งใช้ซ้ำ เช่น การล็อกอิน หรือกรอกฟอร์มเพื่อลดความซ้ำซ้อน
 ┃ ┃ ┗ 📜 e2e.js                 # [Configuration] ตั้งค่าพฤติกรรมก่อนเริ่มทดสอบ
 ┃ ┣ 📂 fixtures/                # ใช้เก็บไฟล์ข้อมูลจำลองสำหรับการทดสอบ (Mock Data/JSON files)
 ┃ ┣ 📂 downloads/               # โฟลเดอร์เก็บไฟล์ที่ถูกดาวน์โหลดจากการทดสอบ
 ┃ ┗ 📂 screenshots/             # โฟลเดอร์เก็บภาพ Screenshot อัตโนมัติเมื่อเทสต์รันไม่ผ่าน
 ┣ 📜 cypress.config.js          # ไฟล์ตั้งค่าหลักของ Cypress (Base URL, Resolution, Project ID)
 ┣ 📜 cypress.env.json           # ไฟล์ตั้งค่าตัวแปรอ้างอิงสภาพแวดล้อมต่างๆ 
 ┗ 📜 package.json               # ชี้แจง Dependencies ตลอดจน Scripts คำสั่งการทำงาน
```

---

## 3. ขอบเขตและ Flow การทดสอบทางธุรกิจ (Business Testing Scenario Coverage)

### 3.1 ระบบสำหรับนิสิต (Student Portal - `cypress/e2e/student/`)
ครอบคลุมการตรวจสอบฟังก์ชันหลักของนิสิต ตั้งแต่การจองคิวจนถึงการจัดการการนัดหมาย แบ่งออกเป็น 4 หมวดหลัก:
* **Authentication (`01_auth`)**: จัดการโฟลวล็อกอินเข้าใช้งานของนิสิต
* **Form Validation (`02_form_validation`)**: ตรวจสอบความถูกต้องของการกรอกข้อมูลในขั้นตอนต่างๆ เช่น 
  * ข้อมูลส่วนตัว (Personal Info), ที่อยู่ (Address Info), รายละเอียดการติดต่อฉุกเฉิน (Emergency Info)
  * การตรวจสอบเงื่อนไข Validation แบบเข้มงวดในการทำใบประเมินความปลอดภัย (Safety Assessment)
  * ตรวจสอบฟิลด์ประเภท Read-only
  * ฟีเจอร์ Form Persistence (ข้อมูลในช่องไม่สูญหายเมื่อนิสิตกดย้อนกลับหน้าระหว่างขั้นตอนกรอกข้อมูล)
* **Booking Journeys (`03_booking_journeys`)**: จำลองเส้นทางการนัดหมายผู้รับบริการ
  * พฤติกรรมเมื่อทำแบบประเมิน DASS-21 Flow
  * พฤติกรรมการนัดหมายของผู้ที่มีความเสี่ยงต่ำรวมถึงการยกเลิกนัด (Low Risk Booking & Cancel)
  * พฤติกรรมการนัดหมายของผู้ที่มีความเสี่ยงสูง (High Risk Booking)
* **Appointment Management (`04_appointment_management`)**: ทดสอบฟีเจอร์จัดการการนัด เช่น การขอเลื่อนนัดหมาย (Postpone Appointment)

### 3.2 ระบบการจัดการหลังบ้าน (Backoffice Portal - `cypress/e2e/backoffice/`)
ครอบคลุมส่วนของแอดมิน หรือเจ้าหน้าที่ในการอนุมัติ ติดตามนิสิตระดับความเสี่ยงสูงและการให้บริการคอลเซ็นเตอร์:
* **Authentication (`01_auth`)**: ทดสอบการล็อกอินสำเร็จ, รหัสผ่านผิด, และการแก้ไขรหัสผ่านส่วนตัว
* **Appointments (`02_appointments`)**: ทำระบบจัดการตารางนัดหมายทั้งหมด
  * มุมมองตารางนัดหมายรวม และแบบปฏิทิน (Schedule & Calendar view)
  * การเปิดและสร้างตารางงานล่วงหน้าของนักจิตวิทยา (Create / Upcoming Schedule)
  * การอนุมัติหรือปฏิเสธนัดหมายนิสิต (Confirm / Reject)
  * ดูโปรไฟล์และประวัติการรับบริการเจาะจงบุคคล (Patient Profile) และการรอดำเนินการเขียน Case Notes
* **Hotline (`03_hotline`)**: ระบบคู่สายด่วนและกรณีฉุกเฉิน 
  * ดูคิวสายด่วนทั้งหมด
  * การสร้าง Case Note เมื่อจบการสนทนา บังคับรูปแบบข้อมูล
  * รายการ Case Note ของสายด่วนที่ค้างรอการบันทึก
* **History (`04_history`)**: ประวัติการให้บริการและค้นหา
  * เช็คความถูกต้องของการฟิลเตอร์และเสิร์ชหาผู้ป่วย หรือเคสระบุเฉพาะเจาะจง เช่น ฟิลเตอร์สถานะ Pending เป็นต้น

---

## 4. สภาพแวดล้อมและการกำหนดค่า (Environment & Configuration)
มีโครงสร้างอิงบน `cypress.config.js` แยก Environment ยืดหยุ่นเพื่อสลับฝั่งทดสอบ:
* **Staging Environment** (ค่าเริ่มต้น): `https://staging.wellness.in.th` *(ใช้ทดสอบโดยไม่กระทบข้อมูลจริง)*
* **Production Environment** : `https://chula.wellness.in.th` *(ใช้รันเช็คความพร้อมบนระบบจริงด้วยการอ่านค่า ENVIRONMENT)*

โดยการทดสอบทั้งหมดตั้งค่า Viewport ไว้ที่ขนาด **1440x900 พิกเซล** เป็นมาตรฐานสำหรับการแสดงผลบนหน้าจอ Desktop และมีการผูก Project ID สำหรับการส่งลีพอร์ตขึ้น Dashboard ของ Cypress (Cypress Cloud)

---

## 5. วิธีการติดตั้งและส่งคำสั่งทดสอบ (Setup & Execution)
สามารถตั้งค่าและรันโปรเจกต์ได้ผ่าน Terminal ตามขั้นตอนเหล่านี้:

1. **ติดตั้งโมดูลที่เกี่ยวข้องทั้งหมด**:
   ```bash
   npm install
   ```
2. **รันคำสั่งทดสอบเบื้องหลัง (Headless Mode / CI/CD)**:
   ```bash
   npm run cy:run 
   # หรือ 
   npx cypress run
   ```
3. **เปิดหน้าต่างทดสอบ Cypress ให้เห็น UI (Interactive Mode)**:
   ```bash
   npx cypress open
   ```
4. **รันการทดสอบและบันทึกผล/วิดีโอขึ้น Cypress Cloud** (สำหรับการวิเคราะห์ผลระยะยาว):
   ```bash
   npm run cy:record
   ```
5. **เปลี่ยน Environment ก่อนเปิดรันแบบรวดเร็ว** (ตัวอย่างตอนเทสต์บน Production):
   ```bash
   CYPRESS_ENV=production npx cypress open
   ```

---

## 6. สรุปจุดแข็งและความครอบคลุมของโปรเจกต์ (Key Strengths)
* **Comprehensive End-to-End Coverage**: การทดสอบจำลองครอบคลุมกระบวนการตั้งแต่จุดเริ่มต้นในฝั่งคนไข้ (ทำแบบทดสอบจิตวิทยา ระบุลักษณะอาการนัดคิว) ไปจนถึงขั้นตอนจบในฝั่งแอดมิน (อนุมัติคิวและบันทึก Case Note หลังบริการ)
* **Reusability / Maintainability**: มีโฟลเดอร์สำหรับ Custom Commands แยกการตั้งค่าตัวแปร เช่น ฟังก์ชันลดบรรทัดโค้ดการล็อกอิน (ทำให้สคริปต์สั้นและปรับแก้ได้ง่ายเวลาเปลี่ยนกระบวนทัศน์การ UI เล็กน้อย)
* **Form & Edge cases Reliability**: ครอบคลุมการเทสต์พวก Edge Case (กรณีที่อาจเกิดขึ้นได้ยากแต่ทำให้เกิดบัก) อาทิ Persistence Form หรือการตรวจสอบเงื่อนไขที่ซับซ้อนอย่าง Dynamic fields ใน Safety Assessment 
* **Ready for Pipeline integration**: พร้อมสำหรับการเอาไปผูกกับ CI/CD Pipeline อย่าง Jenkins หรือ GitHub Actions จากคำสั่ง Headless ในตัว `package.json`
