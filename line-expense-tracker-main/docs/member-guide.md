# คู่มือสมาชิก: ติดตั้ง LINE Money Sheet ใน 5 นาที ⏱️

> **“สร้างระบบจดรายรับรายจ่ายบน LINE ใช้ Google Sheet เป็นฐานข้อมูล ไม่ต้องเขียน Backend”**

ไม่ต้องเขียน Backend เอง ไม่ต้องดูแล Database — ใช้ Google Sheet เป็นฐานข้อมูล + โฮสต์เว็บฟรีบน Vercel · แค่ Copy เทมเพลต กรอกค่า แล้ว Deploy

---

## สิ่งที่ต้องเตรียม

- บัญชี Google (สำหรับ Google Sheet)
- บัญชี LINE (สำหรับ LINE Developers)
- บัญชี [Vercel](https://vercel.com) หรือที่โฮสต์เว็บ Next.js ได้ (ฟรี)

---

## 5 ขั้นตอน

### 1️⃣ Copy เทมเพลต Google Sheet
เปิดลิงก์เทมเพลต กด **ทำสำเนา (Make a copy)** — ชีตจะมาพร้อม 3 หน้า: `Transactions`, `Categories`, `Settings`
👉 รายละเอียด: [setup-google-sheet.md](./setup-google-sheet.md)

### 2️⃣ วางโค้ด Apps Script แล้ว Deploy
ในชีตไปที่ **Extensions › Apps Script** วางโค้ด `Code.gs` รัน `setup()` แล้ว Deploy เป็น **Web App (Anyone)**
คัดลอก **Web app URL** เก็บไว้

### 3️⃣ สร้าง LINE OA + LIFF
ที่ LINE Developers สร้าง **LINE Login channel › LIFF** ตั้ง Endpoint URL เป็นเว็บแอปของคุณ คัดลอก **LIFF ID**
👉 รายละเอียด: [setup-line.md](./setup-line.md)

### 4️⃣ กรอกค่า 3 ตัว แค่นี้พอ
คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ค่า — **นี่คือสิ่งเดียวที่ต้องแก้**

```env
NEXT_PUBLIC_LIFF_ID=2006xxxxxx-aBcdEfGh
NEXT_PUBLIC_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/AKfyc.../exec
NEXT_PUBLIC_APP_NAME=LINE Money Sheet
```

### 5️⃣ เสร็จแล้ว! เริ่มจดเงินได้เลย 🎉
เปิด Rich Menu ในแชท LINE กด **เพิ่มรายการ** ข้อมูลจะวิ่งเข้า Google Sheet ทันที ไม่ต้องดูแล Backend server เอง

---

## ฟีเจอร์ที่ใช้ได้

| หน้า | ทำอะไรได้ |
|---|---|
| 🏠 หน้าหลัก | ดูกำไรสุทธิ / รายรับ / รายจ่ายเดือนนี้, หมวดที่ใช้เยอะสุด, รายการล่าสุด |
| ＋ เพิ่มรายการ | เลือกรายรับ/รายจ่าย, จำนวนเงิน, หมวด, รายละเอียด, วันที่ → บันทึกลง Sheet |
| 🧾 ประวัติ | ดูรายการย้อนหลัง จัดกลุ่มตามวัน, กรองเดือน/ประเภท |
| 📊 รายงาน | Web Dashboard: KPI, กราฟแนวโน้ม 6 เดือน, สัดส่วนหมวด (donut) |
| ⚙️ ตั้งค่า | ดูสถานะการเชื่อมต่อ, ลิงก์เทมเพลต |

---

## คำถามที่พบบ่อย

**ข้อมูลเก็บที่ไหน?**
เก็บใน Google Sheet ของคุณเองทั้งหมด — เราไม่มี Database กลาง คุณเป็นเจ้าของข้อมูล 100%

**ปลอดภัยไหม?**
Apps Script รันในบัญชี Google ของคุณเอง ข้อมูลไม่ออกไปไหน แนะนำให้ตั้ง Web App เป็น "Anyone" เฉพาะตอนใช้งาน

**เพิ่มหมวดหมู่เองได้ไหม?**
ได้ — แก้ที่หน้า `Categories` ในชีต (Name, Type, Emoji, Color) แล้วเพิ่มใน `lib/categories.ts` ให้ตรงกัน

**ยังไม่ได้ตั้งค่า เปิดแอปได้ไหม?**
ได้ — แอปจะรันแบบ **demo mode** ด้วยข้อมูลตัวอย่าง ลองเล่นก่อนได้เลย
