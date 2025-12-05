import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/middleware"
import { Database } from "@/lib/database"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthUser(request)
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const resumes = await Database.getResumes()
    const originalResume = await resumes.findOne({
      _id: new ObjectId(params.id),
      userId: new ObjectId(user.id),
    })

    if (!originalResume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 })
    }

    // Create duplicate resume
    const duplicateResume = {
      userId: new ObjectId(user.id),
      title: `${originalResume.title} (Copy)`,
      jobRole: originalResume.jobRole,
      jobDescription: originalResume.jobDescription,
      content: originalResume.content,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await resumes.insertOne(duplicateResume)

    return NextResponse.json({
      resume: {
        ...duplicateResume,
        _id: result.insertedId,
      },
    })
  } catch (error) {
    console.error("Duplicate resume error:", error)
    return NextResponse.json({ error: "Failed to duplicate resume" }, { status: 500 })
  }
}
