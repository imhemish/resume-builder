"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DashboardNav } from "@/components/dashboard-nav"
import { ResumeCard } from "@/components/resume-card"
import { ResumeViewer } from "@/components/resume-viewer"
import { FileText, PlusCircle, Search } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import type { Resume } from "@/lib/database"
import { Input } from "@/components/ui/input"

export default function ResumesPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [resumes, setResumes] = useState<(Resume & { _id: string })[]>([])
  const [filteredResumes, setFilteredResumes] = useState<(Resume & { _id: string })[]>([])
  const [resumesLoading, setResumesLoading] = useState(true)
  const [selectedResume, setSelectedResume] = useState<(Resume & { _id: string }) | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      loadResumes()
    }
  }, [user])

  useEffect(() => {
    // Filter resumes based on search query
    if (searchQuery.trim()) {
      const filtered = resumes.filter(
        (resume) =>
          resume.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          resume.jobRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
          resume.jobDescription.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      setFilteredResumes(filtered)
    } else {
      setFilteredResumes(resumes)
    }
  }, [searchQuery, resumes])

  const loadResumes = async () => {
    setResumesLoading(true)
    try {
      const response = await fetch("/api/resumes")
      const data = await response.json()
      if (response.ok) {
        setResumes(data.resumes)
      } else {
        throw new Error(data.error || "Failed to load resumes")
      }
    } catch (error) {
      console.error("Failed to load resumes:", error)
      setMessage("Failed to load resumes. Please try again.")
    } finally {
      setResumesLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resume? This action cannot be undone.")) {
      return
    }

    try {
      const response = await fetch(`/api/resumes/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setResumes((prev) => prev.filter((resume) => resume._id !== id))
        setMessage("Resume deleted successfully")
        setTimeout(() => setMessage(""), 3000)
      } else {
        throw new Error("Failed to delete resume")
      }
    } catch (error) {
      console.error("Delete error:", error)
      setMessage("Failed to delete resume. Please try again.")
    }
  }

  const handleDuplicate = async (id: string) => {
    try {
      const response = await fetch(`/api/resumes/${id}/duplicate`, {
        method: "POST",
      })

      const data = await response.json()
      if (response.ok) {
        setResumes((prev) => [data.resume, ...prev])
        setMessage("Resume duplicated successfully")
        setTimeout(() => setMessage(""), 3000)
      } else {
        throw new Error(data.error || "Failed to duplicate resume")
      }
    } catch (error) {
      console.error("Duplicate error:", error)
      setMessage("Failed to duplicate resume. Please try again.")
    }
  }

  const handleView = (resume: Resume & { _id: string }) => {
    setSelectedResume(resume)
  }

  if (loading || resumesLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">My Resumes</h1>
            <p className="text-muted-foreground">
              Manage your AI-generated resumes. View, download, duplicate, or delete your resumes.
            </p>
          </div>
          <Link href="/generate">
            <Button size="lg">
              <PlusCircle className="h-4 w-4 mr-2" />
              Generate New Resume
            </Button>
          </Link>
        </div>

        {message && (
          <Alert className={message.includes("successfully") ? "border-green-200 bg-green-50 mb-6" : "mb-6"}>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {resumes.length > 0 && (
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search resumes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        )}

        {filteredResumes.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResumes.map((resume) => (
              <ResumeCard
                key={resume._id}
                resume={resume}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
                onView={handleView}
              />
            ))}
          </div>
        ) : resumes.length > 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No resumes found</h3>
                <p className="text-muted-foreground mb-4">
                  No resumes match your search criteria. Try adjusting your search terms.
                </p>
                <Button onClick={() => setSearchQuery("")} variant="outline">
                  Clear Search
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <CardTitle>No Resumes Yet</CardTitle>
              <CardDescription>
                You haven't created any resumes yet. Generate your first AI-powered resume to get started.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link href="/generate">
                <Button size="lg">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Generate Your First Resume
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        <ResumeViewer
          resume={selectedResume}
          open={!!selectedResume}
          onClose={() => setSelectedResume(null)}
          onDuplicate={handleDuplicate}
        />
      </div>
    </div>
  )
}
