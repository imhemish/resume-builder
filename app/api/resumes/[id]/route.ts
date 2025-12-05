import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/middleware"
import { Database } from "@/lib/database"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthUser(request)
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const resumes = await Database.getResumes()
    const resume = await resumes.findOne({
      _id: new ObjectId(params.id),
      userId: new ObjectId(user.id),
    })

    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 })
    }

    return NextResponse.json({ resume })
  } catch (error) {
    console.error("Get resume error:", error)
    return NextResponse.json({ error: "Failed to fetch resume" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthUser(request)
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const resumes = await Database.getResumes()
    const result = await resumes.deleteOne({
      _id: new ObjectId(params.id),
      userId: new ObjectId(user.id),
    })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete resume error:", error)
    return NextResponse.json({ error: "Failed to delete resume" }, { status: 500 })
  }
}
