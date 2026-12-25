import { NextResponse } from "next/server"

/** ออกจากระบบ: ลบ cookie admin_session */
export async function POST() {
  const res = NextResponse.json({ success: true })
  res.cookies.set("admin_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })
  return res
}
