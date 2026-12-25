import { NextResponse } from "next/server"

/**
 * ล็อกอินแอดมิน: รับรหัสผ่าน เทียบกับ ADMIN_PASSWORD ใน env
 * ถ้าถูก -> ตั้ง cookie "admin_session" เป็นค่า ADMIN_SESSION_SECRET (httpOnly)
 * ด่าน middleware จะเทียบ cookie นี้ก่อนยอมให้เขียนข้อมูล
 */

// เทียบสตริงแบบ constant-time กัน timing attack
function safeEqual(a: string | undefined, b: string | undefined): boolean {
  if (!a || !b) return false
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

export async function POST(request: Request) {
  const adminPassword = process.env.ADMIN_PASSWORD
  const sessionSecret = process.env.ADMIN_SESSION_SECRET

  // ยังไม่ตั้งค่า env -> ตอบกลางๆ ไม่บอกว่าขาดตัวแปรอะไร
  if (!adminPassword || !sessionSecret) {
    console.error("Auth not configured: missing ADMIN_PASSWORD or ADMIN_SESSION_SECRET")
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 })
  }

  let password = ""
  try {
    const body = await request.json()
    password = typeof body?.password === "string" ? body.password : ""
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }

  if (!safeEqual(password, adminPassword)) {
    return NextResponse.json({ error: "รหัสผ่านไม่ถูกต้อง" }, { status: 401 })
  }

  const res = NextResponse.json({ success: true })
  res.cookies.set("admin_session", sessionSecret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 วัน
  })
  return res
}
