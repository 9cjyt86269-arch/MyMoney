# 💰 LINE Money Sheet

> **จดเงินใน LINE · เก็บลง Google Sheet**
> สร้างระบบจดรายรับรายจ่ายบน LINE ใช้ Google Sheet เป็นฐานข้อมูล — ไม่ต้องเขียน Backend ไม่ต้องมี Database

แอป LIFF (LINE Front-end Framework) สำหรับจดรายรับรายจ่ายผ่านแชท LINE
ข้อมูลทั้งหมดเก็บใน Google Sheet ของผู้ใช้เอง ผ่าน Google Apps Script

> 🎯 **ขอบเขตการใช้งาน: โปรเจกต์นี้ออกแบบมาสำหรับ "ทำใช้เอง / กลุ่มเล็ก"**
> ข้อมูลเก็บใน Google Sheet ของคุณเอง (1 ชีต = 1 คน) — ค่า env แบบ `NEXT_PUBLIC_*` (รวม Script URL และ token) จะอยู่ในฝั่ง client ตามธรรมชาติของ Next.js ซึ่งเหมาะกับการใช้ส่วนตัว (ความเสี่ยงต่ำเพราะ URL สุ่มยาว + เป็นชีตของคุณคนเดียว + มี input validation ฝั่ง backend)
> ถ้าจะ **แจกสาธารณะวงกว้าง** แนะนำเพิ่มชั้นความปลอดภัย: **API proxy** (ซ่อน Script URL/token จาก client) + **verify LINE ID token** — ดู [`docs/deploy.md`](./docs/deploy.md)

---

## ✨ Deliverables (ตาม design "LINE Money Sheet")

| # | ส่วน | สถานะ |
|---|---|---|
| 01 | **LIFF App** — Dashboard / เพิ่มรายการ / ประวัติ / ตั้งค่า | ✅ |
| 02 | **Flex Message** — พิมพ์ในแชท → แยกหมวด/วันที่ → บันทึก + ตอบการ์ด (`Code.gs`) | ✅ โค้ดพร้อม¹ |
| 03 | **คู่มือ Setup** — Step-by-step ใน `docs/` | ✅ |
| 04 | **Web Dashboard** — KPI + กราฟแนวโน้ม + donut (`/web`) | ✅ |

---

## 🧱 สถาปัตยกรรม

```text
LINE OA  →  LIFF App (Next.js)  →  Google Apps Script (Web App)  →  Google Sheet
                                                                    ├─ Transactions
                                                                    ├─ Categories
                                                                    └─ Settings
```

- **Frontend:** Next.js 14 (App Router) + TypeScript + React 18 + `@line/liff`
- **Backend:** Google Apps Script (`doGet`/`doPost`) — ไม่ต้องเขียน/ดูแล Backend server เอง (รันบน Google ฟรี)
- **Host (frontend):** Vercel ฟรี — ตัวเว็บแอปต้องโฮสต์ที่ไหนสักที่ (Vercel เหมาะกับ Next.js ที่สุด)
- **Database:** Google Sheet

---

## 🚀 เริ่มใช้งาน

```bash
# 1) ติดตั้ง
npm install

# 2) ตั้งค่า (หรือข้ามไปเลยเพื่อรัน demo mode)
cp .env.example .env.local
#   แก้ค่า 3 ตัวใน .env.local

# 3) รัน dev
npm run dev
#   เปิด http://localhost:3000
```

> 🧪 **Demo mode:** ถ้าไม่ได้ตั้งค่า `.env.local` แอปจะรันด้วยข้อมูลตัวอย่างทันที (ไม่ต้องเชื่อม LINE / Google Sheet) — เหมาะกับลองเล่นและพัฒนา UI

### ตั้งค่าใช้งานจริง (แก้แค่ 3 ค่า)

```env
NEXT_PUBLIC_LIFF_ID=2006xxxxxx-aBcdEfGh
NEXT_PUBLIC_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/AKfyc.../exec
NEXT_PUBLIC_APP_NAME=LINE Money Sheet
```

👉 วิธีหาค่าแต่ละตัว: [`docs/setup-google-sheet.md`](./docs/setup-google-sheet.md) · [`docs/setup-line.md`](./docs/setup-line.md) · [`docs/member-guide.md`](./docs/member-guide.md)

### 🚀 Deploy ขึ้นใช้งานจริง

`npm run dev` คือ localhost (dev เท่านั้น) — LINE เปิดไม่ได้ ต้อง Deploy ให้มี public HTTPS URL ก่อน:

1. push โค้ดขึ้น GitHub → Import เข้า [Vercel](https://vercel.com) + ใส่ env 3 ตัว → Deploy ได้ URL จริง
2. Deploy Apps Script เป็น Web App (Anyone) → ได้ `/exec` URL
3. ตั้ง **LIFF Endpoint URL** = URL Vercel แล้วเปิด `https://liff.line.me/{LIFF_ID}` บนมือถือ

👉 ขั้นตอนเต็ม + แก้ปัญหา production: [`docs/deploy.md`](./docs/deploy.md)

---

## 📁 โครงสร้างโปรเจกต์

```text
.
├─ app/
│  ├─ (liff)/                 # LIFF app (มือถือ) — มี header + bottom nav ร่วมกัน
│  │  ├─ page.tsx             # 🏠 Dashboard
│  │  ├─ add/page.tsx         # ＋ เพิ่มรายการ
│  │  ├─ history/page.tsx     # 🧾 ประวัติ
│  │  ├─ settings/page.tsx    # ⚙️ ตั้งค่า
│  │  └─ layout.tsx           # App shell
│  ├─ web/                    # 📊 Web Dashboard (เดสก์ท็อป)
│  ├─ providers.tsx           # AppProvider (state กลาง: txns + LIFF profile)
│  ├─ layout.tsx              # root + ฟอนต์ Prompt
│  └─ globals.css             # design tokens
├─ components/                # SummaryCards, TransactionForm, TransactionList, ฯลฯ
├─ lib/
│  ├─ liff.ts                 # เชื่อม LINE Login (LIFF)
│  ├─ google-script.ts        # อ่าน/เขียน Google Sheet (+ demo fallback)
│  ├─ categories.ts           # หมวดหมู่ + อีโมจิ + สี
│  ├─ derive.ts               # คำนวณยอด/จัดกลุ่ม/donut
│  ├─ format.ts               # ฟอร์แมตเงิน/วันที่ไทย
│  ├─ demo-data.ts            # ข้อมูลตัวอย่าง
│  └─ types.ts
├─ google-apps-script/
│  └─ Code.gs                 # backend (วางใน Apps Script)
├─ docs/                      # คู่มือ setup (3 ไฟล์)
├─ prd.md                     # เอกสารต้นทาง
└─ .env.example
```

---

## 🎨 Design System

| Token | ค่า |
|---|---|
| Accent (LINE green) | `#06C755` / dark `#04A14B` |
| Expense red | `#E64545` |
| ฟอนต์ | Prompt (ไทย), JetBrains Mono (โค้ด) |
| หมวดหมู่ | อาหาร 🍜 · เดินทาง 🚌 · ที่พัก 🏠 · บิล ⚡ · ช้อปปิ้ง 🛍️ · บันเทิง 🎬 · เงินเดือน 💼 · รายได้เสริม 🎨 |

ที่มา: Claude Design project **"LINE Money Sheet"**

---

## 🗺️ Roadmap

- **Phase 1** ✅ UI Dashboard, เพิ่มรายการ, เชื่อม LIFF, บันทึกลง Sheet
- **Phase 2** ✅ History, filter, สรุปรายเดือน, Web Dashboard
- **Phase 3** ✅ เทมเพลต Sheet/Apps Script, คู่มือ Setup, `.env.example`
- **Phase 4** ✅ (โค้ด) พิมพ์ "กาแฟ 50" ในแชท → แยกหมวด + วันที่ → บันทึก + Flex ตอบกลับ

¹ Deliverable 02 / Phase 4: โค้ดอยู่ใน `Code.gs` แล้ว ต้องตั้ง **Messaging API channel** + ใส่ `channelAccessToken` ในชีต Settings + ตั้ง Webhook URL เพื่อเปิดใช้ (ดู `docs/index.html` หัวข้อ 07)

---

## 📜 License

MIT — แจกจ่ายและแก้ไขได้อิสระ

---

<div align="center">

**© 2026 บริษัท เอไอ อันล็อก อินโนเวชั่น จำกัด**

</div>
