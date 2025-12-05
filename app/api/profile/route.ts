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

    const profiles = await Database.getUserProfiles()
    const profile = await profiles.findOne({ userId: new ObjectId(user.id) })

    return NextResponse.json({ profile })
  } catch (error) {
    console.error("Get profile error:", error)
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const profileData = await request.json()
    const profiles = await Database.getUserProfiles()

    const profile = {
      userId: new ObjectId(user.id),
      personalInfo: profileData.personalInfo,
      education: profileData.education || [],
      experience: profileData.experience || [],
      skills: profileData.skills || [],
      updatedAt: new Date(),
    }

    // Upsert profile
    const result = await profiles.replaceOne({ userId: new ObjectId(user.id) }, profile, { upsert: true })

    return NextResponse.json({ profile, success: true })
  } catch (error) {
    console.error("Save profile error:", error)
    return NextResponse.json({ error: "Failed to save profile" }, { status: 500 })
  }
}
