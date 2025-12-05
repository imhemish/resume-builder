import type { NextRequest, NextResponse } from "next/server"
import { AuthService } from "./auth"

export async function getAuthUser(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value
  if (!token) return null

  return AuthService.getUserFromToken(token)
}

export function createAuthResponse(response: NextResponse, token: string) {
  response.cookies.set("auth-token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })
  return response
}

export function clearAuthResponse(response: NextResponse) {
  response.cookies.delete("auth-token")
  return response
}
