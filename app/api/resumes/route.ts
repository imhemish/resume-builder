import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/middleware"
import { Database } from "@/lib/database"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const resumes = await Database.getResumes()
    const userResumes = await resumes
      .find({ userId: new ObjectId(user.id) })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ resumes: userResumes })
  } catch (error) {
    console.error("Get resumes error:", error)
    return NextResponse.json({ error: "Failed to fetch resumes" }, { status: 500 })
  }
}
