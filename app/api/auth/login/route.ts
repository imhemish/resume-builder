import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/lib/auth"
import { createAuthResponse } from "@/lib/middleware"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // Validate input
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    // Authenticate user
    const { user, token } = await AuthService.login(email, password)

    // Set auth cookie and return user
    const response = NextResponse.json({ user })
    return createAuthResponse(response, token)
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to sign in" }, { status: 401 })
  }
}
