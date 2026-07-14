# คู่มือ: ตั้งค่า LINE OA + LIFF

> เป้าหมาย: ได้ **LIFF ID** เอาไปใส่ใน `.env.local` เป็นค่า `NEXT_PUBLIC_LIFF_ID`
> และเปิดแอปจาก Rich Menu ในแชท LINE ได้

---

## ภาพรวม

```text
LINE OA (Official Account)
   └─ Rich Menu  ──กดเปิด──▶  LIFF App (เว็บแอปนี้)  ──ส่งข้อมูล──▶  Apps Script ──▶ Google Sheet
```

ต้องมี: บัญชี [LINE Developers](https://developers.line.biz/console/) (ใช้บัญชี LINE ส่วนตัว login ได้)

---

## ขั้นที่ 1 — สร้าง Provider + Channel

1. เข้า [LINE Developers Console](https://developers.line.biz/console/)
2. **Create a new provider** ตั้งชื่อ เช่น `MyMoney`
3. ในโปรไวเดอร์ กด **Create a new channel › LINE Login**
   - App name: `LINE Money Sheet`
   - App type: เลือก **Web app**

> ใช้ **LINE Login** channel สำหรับ LIFF (ถ้าต้องการบอทตอบกลับด้วย ค่อยเพิ่ม **Messaging API** channel ทีหลังใน Phase 4)

---

## ขั้นที่ 2 — เพิ่ม LIFF

1. เข้าไปที่ channel ที่สร้าง ไปแท็บ **LIFF**
2. กด **Add** แล้วกรอกทีละช่อง:

   | ช่อง | ใส่อะไร |
   |---|---|
   | LIFF app name | ชื่ออะไรก็ได้ เช่น `รายจ่าย` |
   | Size | **Full** (เต็มจอ) |
   | Endpoint URL | URL เว็บแอป (Vercel) — ยังไม่มีใส่ `https://example.com` ก่อนได้ แล้วแก้ทีหลัง |
   | Scopes | ติ๊ก **openid** + **profile** (2 อัน) |
   | Add friend option | **On (Normal)** หรือ Off |

   > ⚠️ **Scopes ห้ามลืม:** ต้องติ๊ก `profile` อย่างน้อย ไม่งั้นแอปดึงชื่อ LINE มาแสดงไม่ได้ — **ไม่ต้อง**ติ๊ก `chat_message.write`

3. กด **Add** แล้วคัดลอก **LIFF ID**

```text
2006xxxxxx-aBcdEfGh
```

> 🔑 **คัดลอก "LIFF ID" ไม่ใช่ "LIFF URL"** — ใช้ค่า `2006xxxxxx-aBcdEfGh` ใส่ใน env ไม่ใช่ `https://liff.line.me/2006...` (นั่นคือลิงก์เปิดแอป คนละค่ากัน)
>
> ตอนพัฒนายังไม่มี URL จริง ใส่ placeholder ที่ Endpoint URL ก่อนได้ แล้วหลัง Deploy ค่อยกลับมาแก้เป็น URL Vercel จริง

---

## ขั้นที่ 3 — ใส่ค่าในแอป

เปิด `.env.local`:

```env
NEXT_PUBLIC_LIFF_ID=2006xxxxxx-aBcdEfGh
NEXT_PUBLIC_APP_NAME=LINE Money Sheet
```

> ถ้าปล่อย `NEXT_PUBLIC_LIFF_ID` ว่างไว้ แอปจะรันแบบ **demo mode** (ไม่ล็อกอิน LINE, ใช้ชื่อผู้ใช้ตัวอย่าง) — เหมาะกับตอนพัฒนา

---

## ขั้นที่ 4 — Deploy เว็บแอป

แนะนำ [Vercel](https://vercel.com/) (ฟรี):

1. push โค้ดขึ้น GitHub
2. ที่ Vercel **New Project › Import** repo
3. ใส่ Environment Variables 3 ตัว (`NEXT_PUBLIC_LIFF_ID`, `NEXT_PUBLIC_GOOGLE_SCRIPT_URL`, `NEXT_PUBLIC_APP_NAME`)
4. **Deploy** แล้วเอา URL จริงกลับไปแก้ **Endpoint URL** ของ LIFF (ขั้นที่ 2)

---

## ขั้นที่ 5 — นำ LIFF URL ไปใช้ + ทำ Rich Menu

หลังตั้ง Endpoint URL เป็น URL จริงแล้ว แอปจะเปิดผ่าน **LIFF URL** ได้ (คนละค่ากับ LIFF ID):

```text
https://liff.line.me/2006xxxxxx-aBcdEfGh
```

เอา LIFF URL ไปใช้ได้ 3 ทาง: **แชร์ลิงก์ตรง ๆ** · **ข้อความต้อนรับ (Greeting)** · **Rich Menu**

### ทำ Rich Menu (ไม่ต้องเขียนโค้ด)

> ⚠️ Rich Menu อยู่บน **LINE Official Account (OA)** ไม่ใช่ LINE Login channel — ต้องมี OA ก่อน (สร้างจาก Messaging API channel จะได้ OA มาอัตโนมัติ หรือที่ `manager.line.biz`)

1. เข้า **LINE Official Account Manager** (`manager.line.biz`) เลือก OA ของคุณ
2. เมนู **ริชเมนู (Rich menus) › สร้างใหม่**
3. ตั้งชื่อ + ช่วงเวลาแสดงผล + เลือกเทมเพลต layout + อัปโหลดรูปพื้นหลัง
4. แต่ละปุ่ม → **Action → ชนิด "ลิงก์ (Link)"** → URL = **LIFF URL** → label เช่น `เปิดแอป` / `เพิ่มรายการ`
5. **บันทึก + ตั้งเป็นค่าเริ่มต้น**

ผู้ใช้ที่เพิ่ม OA เป็นเพื่อน จะเห็น Rich Menu ด้านล่างแชท กดปุ่มแล้วเปิดแอปได้ทันที — ตรงกับภาพในดีไซน์ที่เปิดจาก Rich Menu

---

## ทดสอบ

เปิดลิงก์ `https://liff.line.me/{LIFF_ID}` ในมือถือที่มีแอป LINE — ควรเด้งเข้าแอปนี้ พร้อมชื่อ LINE ของคุณบนหน้า Dashboard ✅

## สรุปค่าที่ต้องเก็บ

| ค่า | ได้จาก | ใส่ที่ |
|---|---|---|
| `NEXT_PUBLIC_LIFF_ID` | LINE Login channel › LIFF | `.env.local` |
| `NEXT_PUBLIC_GOOGLE_SCRIPT_URL` | [Apps Script Web App](./setup-google-sheet.md) | `.env.local` |
| `NEXT_PUBLIC_APP_NAME` | ตั้งเอง | `.env.local` |
