ได้ครับพี่หนึ่ง วางเป็นโปรเจกต์แจกสมาชิกแบบนี้เลย

## เป้าหมายโปรเจกต์

**LINE Expense Tracker**
ระบบจดรายรับรายจ่ายผ่าน LINE + Google Sheet
สมาชิกเอาไปใช้เองได้ โดยไม่ต้องมีฐานข้อมูล

## โครงระบบ

LINE OA
→ LIFF App
→ Google Apps Script
→ Google Sheet

## MVP ที่ควรทำก่อน

### 1. หน้าเพิ่มรายการ

มีฟอร์มให้กรอก

* ประเภท: รายรับ / รายจ่าย
* จำนวนเงิน
* หมวดหมู่
* รายละเอียด
* วันที่

กดบันทึกแล้วส่งเข้า Google Sheet

### 2. Dashboard

แสดงผลจาก Google Sheet

* รายรับเดือนนี้
* รายจ่ายเดือนนี้
* กำไรสุทธิ
* รายการล่าสุด
* หมวดที่ใช้เยอะสุด

### 3. Google Sheet Template

ทำชีตสำเร็จรูปให้สมาชิก Copy

ชีตควรมี 3 หน้า:

```text
Transactions
Categories
Settings
```

### 4. Apps Script Template

ให้สมาชิก Copy โค้ดไปวาง แล้ว Deploy เป็น Web App

หน้าที่ของ Apps Script:

* รับข้อมูลจาก LIFF
* บันทึกลง Sheet
* ดึงรายการย้อนหลัง
* ส่งสรุปกลับให้ Dashboard

## โครงไฟล์โปรเจกต์

```text
line-expense-tracker/
├─ app/
│  ├─ page.tsx              // Dashboard
│  ├─ add/page.tsx          // เพิ่มรายการ
│  ├─ history/page.tsx      // รายการย้อนหลัง
│  └─ settings/page.tsx     // ตั้งค่า
├─ components/
│  ├─ SummaryCards.tsx
│  ├─ TransactionForm.tsx
│  └─ TransactionList.tsx
├─ lib/
│  ├─ liff.ts
│  └─ google-script.ts
├─ docs/
│  ├─ setup-line.md
│  ├─ setup-google-sheet.md
│  └─ member-guide.md
├─ google-apps-script/
│  └─ Code.gs
├─ .env.example
└─ README.md
```

## Roadmap พัฒนา

### Phase 1: ตัวใช้งานได้จริง

* สร้าง UI หน้า Dashboard
* สร้างหน้าเพิ่มรายรับรายจ่าย
* เชื่อม LIFF
* ส่งข้อมูลเข้า Apps Script
* บันทึกลง Google Sheet

### Phase 2: ใช้งานสะดวกขึ้น

* หน้า History
* Filter เดือน / ประเภท / หมวดหมู่
* สรุปยอดรายเดือน
* แก้ไข / ลบรายการ

### Phase 3: แจกสมาชิก

* ทำ Google Sheet Template
* ทำ Apps Script Template
* ทำคู่มือ Setup แบบ Step-by-step
* ทำไฟล์ `.env.example`
* ทำวิดีโอสอนติดตั้ง

### Phase 4: เพิ่ม AI

* พิมพ์ใน LINE เช่น “กาแฟ 65”
* AI แยกว่าเป็นรายจ่าย หมวดอาหาร
* บันทึกอัตโนมัติ
* สรุปรายจ่ายปลายเดือน

## สิ่งที่ควรล็อกให้สมาชิกแก้น้อยที่สุด

ให้สมาชิกแก้แค่ 3 ค่า:

```env
NEXT_PUBLIC_LIFF_ID=
NEXT_PUBLIC_GOOGLE_SCRIPT_URL=
NEXT_PUBLIC_APP_NAME=
```

## ฟีเจอร์ที่ไม่ควรทำในเวอร์ชันแรก

ยังไม่ต้องมี:

* ระบบสมาชิกหลายคนซับซ้อน
* Subscription
* Database
* Login ด้วย Google
* ระบบบัญชีเต็มรูปแบบ
* ออกใบกำกับภาษี

เพราะเป้าหมายคือ “แจกแล้วใช้ได้เร็ว”

## ชื่อโปรเจกต์ที่เหมาะ

ผมแนะนำชื่อ:

**LINE Money Sheet**

เข้าใจง่ายสุด: จดเงินใน LINE เก็บลง Google Sheet

คอนเซปต์ขายสมาชิก:

**“สร้างระบบจดรายรับรายจ่ายบน LINE ใช้ Google Sheet เป็นฐานข้อมูล ไม่ต้องเขียน Backend”**
