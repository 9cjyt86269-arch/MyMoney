# คู่มือ: ตั้งค่า Google Sheet + Apps Script

> เป้าหมาย: ได้ Web App URL หนึ่งเส้น เอาไปใส่ใน `.env.local` เป็นค่า `NEXT_PUBLIC_GOOGLE_SCRIPT_URL`

ใช้เวลาประมาณ 3 นาที ไม่ต้องเขียนโค้ดเอง — แค่ copy/paste

---

## ขั้นที่ 1 — สร้าง Google Sheet เปล่า

1. เปิด [sheets.new](https://sheets.new) (หรือสร้างชีตใหม่ใน Google Drive)
2. ตั้งชื่อไฟล์ เช่น `LINE Money Sheet`

> ถ้ามีลิงก์เทมเพลตสำเร็จรูปอยู่แล้ว ให้กด **ไฟล์ › ทำสำเนา (Make a copy)** แล้วข้ามไปขั้นที่ 4 ได้เลย

---

## ขั้นที่ 2 — วางโค้ด Apps Script

1. ในชีต ไปที่เมนู **Extensions › Apps Script**
2. ลบโค้ดเดิมที่มีอยู่ (`function myFunction() {}`)
3. เปิดไฟล์ [`google-apps-script/Code.gs`](../google-apps-script/Code.gs) ในโปรเจกต์นี้ คัดลอกทั้งหมดมาวาง
4. กด 💾 **Save**

---

## ขั้นที่ 3 — รัน `setup()` หนึ่งครั้ง

1. ที่แถบฟังก์ชันด้านบน เลือก **`setup`**
2. กด **▶ Run**
3. ครั้งแรกจะขออนุญาต — กด **Review permissions › เลือกบัญชี › Advanced › Go to … (unsafe) › Allow**
4. เมื่อเสร็จ ชีตจะมี 3 หน้าให้อัตโนมัติ:

```text
Transactions   ← เก็บทุกรายการ (Id, Date, Type, Amount, Category, Note, UserId, CreatedAt)
Categories     ← หมวดหมู่ + อีโมจิ + สี (แก้เพิ่มได้)
Settings       ← ค่าตั้งต้น เช่น appName, currency
```

---

## ขั้นที่ 4 — Deploy เป็น Web App

1. มุมขวาบน กด **Deploy › New deployment**
2. ไอคอนเฟือง ⚙️ เลือก **Web app**
3. ตั้งค่า 3 ช่องนี้ให้ตรงเป๊ะ:

   | ช่อง | เลือก | ทำไม |
   |---|---|---|
   | Description | อะไรก็ได้ เช่น `money-tracker` | แค่ป้ายชื่อเวอร์ชัน |
   | Execute as | **Me** (อีเมลคุณ) | รันด้วยสิทธิ์คุณ จึงเขียนชีตได้ |
   | Who has access | **Anyone** | ให้แอปในมือถือเรียกได้โดยไม่ต้อง login Google |

   > ⚠️ **จุดพลาดอันดับ 1:** ค่าเริ่มต้นของ "Who has access" คือ `Only myself` — **ต้องเปลี่ยนเป็น `Anyone`** ไม่งั้นแอปจะบันทึก/ดึงข้อมูลไม่ได้เลย

4. กด **Deploy** → ถ้าเด้งขอสิทธิ์: **Authorize access** → เลือกบัญชี → Advanced → Go to... (unsafe) → Allow
5. คัดลอก **Web app URL** — ใช้เฉพาะอันที่ลงท้าย **`/exec`** (ไม่ใช่ `/dev`)

```text
https://script.google.com/macros/s/AKfycb....../exec
```

---

## ขั้นที่ 5 — เอา URL ไปใส่ในแอป

เปิดไฟล์ `.env.local` แล้วใส่:

```env
NEXT_PUBLIC_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/AKfycb....../exec
```

เสร็จแล้ว! แอปจะอ่าน/เขียนข้อมูลผ่าน Google Sheet ทันที 🎉

---

## ขั้นที่ 6 (ทางเลือก) — ใส่ secret token กันคนยิงมั่ว

Web App แบบ "Anyone" หมายถึงใครรู้ URL ก็ยิงข้อมูลเข้าได้ ถ้าอยากกันการยิงมั่วจาก URL ที่หลุด ให้ตั้ง token ลับ:

1. ในชีตหน้า **Settings** หาแถว `apiToken` แล้วใส่รหัสลับสุ่ม ๆ ยาว ๆ ในคอลัมน์ Value
   เช่น `k7Qm2x9Lp4Rz8Wt3` (สุ่มเองให้เดายาก)
2. ใส่ค่าเดียวกันใน `.env.local` ของเว็บแอป:

   ```env
   NEXT_PUBLIC_API_TOKEN=k7Qm2x9Lp4Rz8Wt3
   ```

3. Redeploy เว็บแอป (ถ้าอยู่บน Vercel)

จากนั้นทุก request ที่ไม่มี token ตรงกันจะถูกปฏิเสธด้วย `{ "ok": false, "error": "unauthorized" }`

> ⚠️ token นี้ฝังอยู่ในฝั่ง client (เห็นได้ถ้าเปิด DevTools) จึงกันได้แค่ "การยิงมั่ว/บอทสแกน URL" ไม่ได้กันคนที่เปิดแอปแล้วตั้งใจดูโค้ด
> ถ้าต้องการความปลอดภัยสูงกว่านี้ ให้ verify **LINE ID token** ฝั่ง Apps Script แทน (Phase ถัดไป)
>
> ปล่อย `apiToken` ว่างไว้ = ไม่บังคับ token (เข้ากันได้กับการตั้งค่าเดิม)

---

## ทดสอบเร็ว ๆ

เปิด Web app URL ตรง ๆ ในเบราว์เซอร์ ควรเห็น JSON แบบนี้:

```json
{ "ok": true, "transactions": [] }
```

ถ้าเห็นแบบนี้ = ใช้งานได้ ✅

---

## อัปเดตโค้ดภายหลัง

ถ้าแก้ `Code.gs` แล้วต้องการให้มีผล ต้อง **Deploy › Manage deployments › ✏️ Edit › Version: New version › Deploy**
(URL เดิมจะใช้ได้ต่อ ไม่ต้องเปลี่ยนใน `.env`)

## แก้ปัญหาที่พบบ่อย

| อาการ | วิธีแก้ |
|---|---|
| กดบันทึกแล้วไม่เข้า Sheet | ตรวจ **Who has access = Anyone** และ URL ลงท้าย `/exec` (ไม่ใช่ `/dev`) |
| ดึงรายการไม่ขึ้น | เปิด URL ตรง ๆ ดูว่าได้ JSON ไหม / รัน `setup()` แล้วหรือยัง |
| ภาษาไทยเพี้ยน | ปกติ Apps Script เก็บ UTF-8 อยู่แล้ว เช็คว่า header ตรงกับ `TXN_HEADERS` |
