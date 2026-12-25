import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * ด่านตรวจสิทธิ์ฝั่งเซิร์ฟเวอร์ (ร่างจากทีมน้อง AI: ภูผา/ใบบัว/ต้นกล้า แล้วปรับให้เข้ากับโครงเว็บจริง)
 *
 * ปัญหาเดิม: ทุก API ที่เขียนข้อมูล (PUT /api/contact, PUT /api/contact-info ฯลฯ)
 * ไม่ตรวจสิทธิ์เลย ใครก็ยิงแก้ข้อมูลได้ และหน้า /admin ก็เปิดโล่ง
 *
 * กติกา:
 *  - GET/HEAD/OPTIONS: ปล่อยผ่านทั้งหมด (คนทั่วไปดูเว็บได้ปกติ)
 *  - POST /api/contact: ปล่อยผ่าน เพราะเป็น "ฟอร์มติดต่อ" ของผู้เข้าชม (ไม่ใช่ของแอดมิน)
 *  - /api/admin/login, /api/admin/logout: ปล่อยผ่าน เพราะเป็นประตูสำหรับล็อกอินเอง
 *  - POST/PUT/DELETE/PATCH อื่น ๆ ใต้ /api/*: ต้องมี cookie แอดมินที่ถูกต้อง ไม่งั้นตอบ 401
 *  - หน้า /admin/* (ยกเว้น /admin/login): ถ้ายังไม่ล็อกอิน เด้งไปหน้า login
 */

// เทียบสตริงแบบ constant-time กัน timing attack (ตามที่ใบบัวแนะนำ)
function safeEqual(a: string | undefined, b: string | undefined): boolean {
  if (!a || !b) return false
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

function isLoggedIn(request: NextRequest): boolean {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) return false // ยังไม่ตั้ง env = ถือว่าไม่มีใครผ่าน
  const cookie = request.cookies.get("admin_session")?.value
  return safeEqual(cookie, secret)
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const method = request.method

  // ----- 1) ป้องกัน API ที่เขียนข้อมูล -----
  if (pathname.startsWith("/api/")) {
    const readOnly = method === "GET" || method === "HEAD" || method === "OPTIONS"
    const isPublicContactForm = method === "POST" && pathname === "/api/contact"
    const isAuthRoute =
      pathname === "/api/admin/login" || pathname === "/api/admin/logout"

    if (readOnly || isPublicContactForm || isAuthRoute) {
      return NextResponse.next()
    }

    // เหลือแต่คำขอเขียนของแอดมิน -> ต้องล็อกอิน
    if (!isLoggedIn(request)) {
      return NextResponse.json(
        { error: "Unauthorized: ต้องล็อกอินแอดมินก่อน" },
        { status: 401 }
      )
    }
    return NextResponse.next()
  }

  // ----- 2) กันหน้า /admin ไม่ให้คนที่ยังไม่ล็อกอินเข้า -----
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") return NextResponse.next()
    if (!isLoggedIn(request)) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = "/admin/login"
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/api/:path*", "/admin/:path*"],
}
