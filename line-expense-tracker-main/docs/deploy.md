# คู่มือ: Deploy ขึ้นใช้งานจริง (Production)

> คู่มือตัวอื่นพาไปแค่ `npm run dev` (localhost) — ใช้พัฒนา/ลองเล่นเท่านั้น
> ไฟล์นี้คือวิธีทำให้ **คนอื่นเปิดใช้ผ่าน LINE ได้จริง**

---

## ทำไม localhost ใช้กับ LINE ไม่ได้

LINE LIFF บังคับให้ **Endpoint URL เป็น public HTTPS** — `http://localhost:3000` เปิดได้แค่ในเครื่องคุณเอง
เครื่องอื่น / แอป LINE บนมือถือ มองไม่เห็น เลยต้องเอาเว็บแอป "ขึ้นเน็ต" ก่อน

```text
DEV  :  เครื่องคุณ ─▶ localhost:3000            (LINE มองไม่เห็น)
PROD :  ทุกคน     ─▶ https://your-app.vercel.app (LINE เปิดได้)
```

มี 3 ส่วนต้อง online:

| ส่วน | วิธีทำให้ online |
|---|---|
| เว็บแอป (Next.js) | Deploy ขึ้น Vercel → ได้ HTTPS URL |
| Google Apps Script | Deploy เป็น Web App → ได้ `/exec` URL (public อยู่แล้ว) |
| LINE LIFF | เอา URL เว็บแอปไปตั้งเป็น Endpoint URL |

---

## ส่วน A — Deploy เว็บแอปขึ้น Vercel (แนะนำ, ฟรี)

Vercel เป็นเจ้าของ Next.js รองรับ native ที่สุด

### A1. push โค้ดขึ้น GitHub

```bash
cd "LINE Expense Tracker"
git init
git add .
git commit -m "init: LINE Money Sheet"
# สร้าง repo ที่ github.com ก่อน แล้ว:
git remote add origin https://github.com/<user>/line-money-sheet.git
git push -u origin main
```

> `.env.local` อยู่ใน `.gitignore` อยู่แล้ว — ค่าลับจะไม่ขึ้น GitHub (ถูกต้อง)

### A2. Import เข้า Vercel

1. เข้า [vercel.com](https://vercel.com) → **Add New… › Project**
2. เลือก repo ที่เพิ่ง push
3. Framework Preset จะขึ้น **Next.js** อัตโนมัติ — ไม่ต้องแก้

### A3. ใส่ Environment Variables (สำคัญ!)

ในหน้า Import กดเปิด **Environment Variables** ใส่ 3 ตัว:

```text
NEXT_PUBLIC_LIFF_ID            = 2006xxxxxx-aBcdEfGh
NEXT_PUBLIC_GOOGLE_SCRIPT_URL  = https://script.google.com/macros/s/AKfyc.../exec
NEXT_PUBLIC_APP_NAME           = LINE Money Sheet
```

> ❗ ค่าขึ้นต้น `NEXT_PUBLIC_` ถูกฝังตอน **build** — ถ้าแก้ env ทีหลังต้องกด **Redeploy** ใหม่ทุกครั้ง

### A4. Deploy

กด **Deploy** รอ ~1 นาที จะได้ URL เช่น `https://line-money-sheet.vercel.app`
เปิด URL นั้น → ควรเห็นแอป (โหมดจริง ดึงข้อมูลจาก Sheet ของคุณ)

---

## ส่วน B — Apps Script (ยืนยันว่า public)

ถ้าทำตาม [`setup-google-sheet.md`](./setup-google-sheet.md) แล้ว ข้อนี้เสร็จอยู่แล้ว ตรวจซ้ำว่า:

- Deploy เป็น **Web app** · Execute as **Me** · Who has access **Anyone**
- URL ลงท้าย `/exec` (ไม่ใช่ `/dev`)
- เปิด URL ตรง ๆ ในเบราว์เซอร์ได้ JSON `{ "ok": true, "transactions": [...] }`

> Apps Script web app เป็น public endpoint โดยธรรมชาติ — ไม่ต้อง deploy ที่ไหนเพิ่ม

---

## ส่วน C — ผูกกับ LINE ให้เปิดผ่านแชทได้

### C1. ตั้ง Endpoint URL ของ LIFF

1. [LINE Developers](https://developers.line.biz/console/) › channel ของคุณ › แท็บ **LIFF**
2. แก้ **Endpoint URL** = URL จาก Vercel (เช่น `https://line-money-sheet.vercel.app`)
3. Save

### C2. เปิดผ่าน LIFF URL

ลิงก์เปิดแอปในแอป LINE คือ:

```text
https://liff.line.me/{LIFF_ID}
```

เปิดบนมือถือที่มีแอป LINE → เด้งเข้าแอปนี้ พร้อมชื่อ LINE ของผู้ใช้ ✅

### C3. (ทางเลือก) Rich Menu / ปุ่มในแชท

ถ้ามี **Messaging API** channel ตั้ง Rich Menu ให้ปุ่ม action เป็น `uri` ชี้ไป `https://liff.line.me/{LIFF_ID}`
ผู้ใช้กดปุ่มในแชทแล้วเปิดแอปได้เลย

---

## ทดสอบกับ LINE ก่อน Deploy จริง (tunnel)

อยากลองเปิดผ่าน LINE ตั้งแต่ตอนยัง dev อยู่ ใช้ tunnel เปิด localhost ออกเน็ตชั่วคราว:

```bash
# ติดตั้ง cloudflared (macOS)
brew install cloudflared

# รัน dev ไว้ก่อน (npm run dev) แล้วเปิด tunnel
cloudflared tunnel --url http://localhost:3000
# จะได้ URL https://random-name.trycloudflare.com
```

เอา URL `trycloudflare.com` นั้นไปใส่เป็น LIFF Endpoint URL ชั่วคราวเพื่อทดสอบ
(ngrok ก็ได้: `ngrok http 3000`)

---

## แก้ปัญหาที่พบบ่อย (Production)

| อาการ | สาเหตุ / วิธีแก้ |
|---|---|
| เปิด LIFF แล้วขาว/ค้าง | Endpoint URL ผิด หรือยังเป็น localhost — ตั้งเป็น URL Vercel |
| ข้อมูลไม่ขึ้น / บันทึกไม่เข้า | `NEXT_PUBLIC_GOOGLE_SCRIPT_URL` ผิด หรือ Apps Script ไม่ใช่ Anyone |
| แก้ env แล้วไม่เปลี่ยน | ต้อง **Redeploy** บน Vercel (env ฝังตอน build) |
| โดน CORS ตอน fetch | โค้ดใช้ `text/plain` เลี่ยง preflight อยู่แล้ว ถ้ายังเจอ ดูหัวข้อ "API proxy" ด้านล่าง |
| ชื่อผู้ใช้เป็น "หนึ่ง" (demo) | `NEXT_PUBLIC_LIFF_ID` ยังว่าง หรือเปิดนอกแอป LINE |

---

## (ทางเลือกขั้นสูง) เลี่ยง CORS ด้วย API proxy

ถ้าเจอปัญหา CORS กับ Apps Script ให้ย้ายการเรียกไปฝั่ง server ของ Next.js แทน (เบราว์เซอร์เรียก `/api/...` ของตัวเอง = ไม่มี CORS):

```ts
// app/api/transactions/route.ts
export async function GET() {
  const url = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL + "?action=list";
  const r = await fetch(url);
  return Response.json(await r.json());
}
```

แล้วใน `lib/google-script.ts` เปลี่ยนปลายทางจาก `SCRIPT_URL` เป็น `/api/transactions`
(ยังคงแนวคิด "ไม่มี backend แยก" — เพราะ proxy รันบน Vercel เดียวกัน)

---

## สรุป checklist ขึ้นจริง

- [ ] รัน `setup()` ใน Apps Script + Deploy Web App (Anyone) → ได้ `/exec` URL
- [ ] push โค้ดขึ้น GitHub
- [ ] Import เข้า Vercel + ใส่ env 3 ตัว → Deploy → ได้ URL
- [ ] ตั้ง LIFF Endpoint URL = URL Vercel
- [ ] เปิด `https://liff.line.me/{LIFF_ID}` บนมือถือ → ใช้งานได้ 🎉
