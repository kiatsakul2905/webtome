This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## การตั้งค่าแอดมิน (Admin authentication)

ตั้งแต่เวอร์ชันนี้ ทุก API ที่แก้ไขข้อมูล (PUT/POST/DELETE ใต้ `/api/*` ยกเว้นฟอร์มติดต่อ
`POST /api/contact`) และหน้า `/admin` ต้องล็อกอินแอดมินก่อน โดยตรวจสิทธิ์ฝั่งเซิร์ฟเวอร์ใน
`middleware.ts`

ต้องตั้งค่า Environment Variables 2 ตัว (บน Vercel: Project → Settings → Environment Variables):

| ตัวแปร | ความหมาย |
| --- | --- |
| `ADMIN_PASSWORD` | รหัสผ่านที่ใช้ล็อกอินที่หน้า `/admin/login` |
| `ADMIN_SESSION_SECRET` | สตริงสุ่มยาว ๆ ที่เก็บใน cookie (สร้างด้วย `openssl rand -hex 32`) |

วิธีใช้งาน:
1. ไปที่ `/admin` → ระบบจะพาไปหน้า `/admin/login`
2. ใส่ `ADMIN_PASSWORD` → ระบบตั้ง cookie `admin_session` (httpOnly) ให้ 7 วัน
3. จากนั้นแก้ไขข้อมูลในหน้า `/admin` ได้ตามปกติ กด "ออกจากระบบ" เพื่อล้าง cookie

> ผู้เข้าชมทั่วไปยังดูเว็บ (คำขอ GET) และส่งฟอร์มติดต่อได้ตามเดิม
