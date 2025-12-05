import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/lib/auth"
import { createAuthResponse } from "@/lib/middleware"

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json()

    // Validate input
    if (!email || !password || !name) {
      return NextResponse.json({ error: "Email, password, and name are required" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters long" }, { status: 400 })
    }

    // Create user
    const { user, token } = await AuthService.signup(email, password, name)

    // Set auth cookie and return user
    const response = NextResponse.json({ user })
    return createAuthResponse(response, token)
  } catch (error) {
    console.error("Signup error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create account" },
      { status: 400 },
    )
  }
}
