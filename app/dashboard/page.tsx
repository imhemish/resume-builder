"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardNav } from "@/components/dashboard-nav"
import { PlusCircle, FileText, User, Sparkles } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [hasProfile, setHasProfile] = useState(false)
  const [profileLoading, setProfileLoading] = useState(true)
  const [resumeCount, setResumeCount] = useState(0)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      checkProfile()
      loadResumeCount()
    }
  }, [user])

  const checkProfile = async () => {
    try {
      const response = await fetch("/api/profile")
      const data = await response.json()
      setHasProfile(!!data.profile && !!data.profile.personalInfo?.name)
    } catch (error) {
      console.error("Failed to check profile:", error)
    } finally {
      setProfileLoading(false)
    }
  }

  const loadResumeCount = async () => {
    try {
      const response = await fetch("/api/resumes")
      const data = await response.json()
      if (response.ok) {
        setResumeCount(data.resumes.length)
      }
    } catch (error) {
      console.error("Failed to load resume count:", error)
    }
  }

  if (loading || profileLoading) {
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Welcome back, {user.name}!</h1>
          <p className="text-muted-foreground">
            Create professional, AI-tailored resumes that help you land your dream job.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Profile Setup */}
          <Card className={!hasProfile ? "border-primary" : ""}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                <CardTitle>Profile Setup</CardTitle>
              </div>
              <CardDescription>
                {hasProfile ? "Update your profile information" : "Complete your profile to get started"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/profile">
                <Button className="w-full" variant={hasProfile ? "outline" : "default"}>
                  {hasProfile ? "Edit Profile" : "Complete Profile"}
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Generate Resume */}
          <Card className={hasProfile ? "border-secondary" : ""}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-secondary" />
                <CardTitle>Generate Resume</CardTitle>
              </div>
              <CardDescription>Create a tailored resume for a specific job role</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/generate">
                <Button className="w-full" disabled={!hasProfile} variant="secondary">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Generate Resume
                </Button>
              </Link>
              {!hasProfile && <p className="text-xs text-muted-foreground mt-2">Complete your profile first</p>}
            </CardContent>
          </Card>

          {/* My Resumes */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <CardTitle>My Resumes</CardTitle>
              </div>
              <CardDescription>
                {resumeCount > 0 ? `${resumeCount} resume${resumeCount === 1 ? "" : "s"} created` : "No resumes yet"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/resumes">
                <Button className="w-full bg-transparent" variant="outline">
                  {resumeCount > 0 ? "View All Resumes" : "View Resumes"}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Getting Started Guide */}
        {!hasProfile && (
          <Card className="bg-card border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Getting Started
              </CardTitle>
              <CardDescription>Follow these steps to create your first AI-powered resume</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                    1
                  </div>
                  <div>
                    <h4 className="font-medium">Complete Your Profile</h4>
                    <p className="text-sm text-muted-foreground">
                      Add your personal information, education, work experience, and skills
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-sm font-medium">
                    2
                  </div>
                  <div>
                    <h4 className="font-medium">Generate Your Resume</h4>
                    <p className="text-sm text-muted-foreground">
                      Provide a job description and let AI create a tailored resume
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-sm font-medium">
                    3
                  </div>
                  <div>
                    <h4 className="font-medium">Download & Apply</h4>
                    <p className="text-sm text-muted-foreground">
                      Download your professional resume and start applying to jobs
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
